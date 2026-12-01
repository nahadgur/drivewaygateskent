// app/services/[serviceSlug]/page.tsx
'use client';

import { useState, type ReactNode } from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { GuideCard } from '@/components/GuideCard';
import { getServiceBySlug, serviceRelatedPosts } from '@/data/services';
import { blogArticles } from '@/data/blog';
import { FAQS_SERVICES } from '@/data/site';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { FAQ } from '@/components/FAQ';
import { LeadFormModal } from '@/components/LeadFormModal';
import { HeroLeadForm } from '@/components/HeroLeadForm';
import { PricingSection } from '@/components/PricingSection';

/* Inline markdown-link parser, the same [text](url) syntax the blog renderer uses.
   Root-relative links use next/link; external links open in a new tab.
   Plain text with no [..](..) is returned unchanged. */
function renderInline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const [, label, href] = m;
    if (href.startsWith('/')) {
      out.push(<Link key={`il-${k++}`} href={href} className="inline-link">{label}</Link>);
    } else {
      out.push(<a key={`il-${k++}`} href={href} target="_blank" rel="noopener noreferrer" className="inline-link">{label}</a>);
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

interface ServiceContent {
  intro: string[];
  benefits: { title: string; desc: string }[];
  candidateIntro: string;
  candidates: string[];
  process: { title: string; desc: string }[];
  // Optional per-service overrides. Services without them keep the shared template wording.
  headings?: { specification?: string; benefits?: string; areas?: string; candidates?: string; process?: string; faqs?: string };
  sections?: { heading: string; paragraphs: string[] }[];
  areasIntro?: string;
  candidateOutro?: string;
  costs?: { heading: string; paragraphs: string[]; includesHeading: string; includes: string[] };
  generalFaqs?: boolean;
}

const serviceContent: Record<string, ServiceContent> = {
  'electric-sliding': {
    intro: [
      "Kent driveways throw up conditions that favour sliding gates more often than you might expect from a county in the South East. The chalk ridge of the North Downs creates sharp elevation changes between road and entrance, particularly on properties between Wrotham and Folkestone where the scarp face drops steeply. Through the Weald, between Tonbridge and Tenterden, clay soils on rolling terrain produce driveways that slope, curve, or both. In either situation, a sliding gate sidesteps the gradient problem by running horizontally along the boundary rather than sweeping through a vertical arc that the slope would obstruct.",
      "Two configurations account for nearly every Kent residential installation. Ground-track systems run on a steel channel set into a concrete foundation at surface level: the standard choice on flat or near-flat approaches. Cantilever systems suspend the gate from an elevated rail, removing the track entirely. The cantilever option comes into play where the gradient makes a level track unachievable without heavy earthwork, where a decorative block-paved or cobbled surface should not be cut, or where leaf fall from the mature broadleaf trees common on Kent rural properties would clog a ground channel within weeks of installation.",
      "Run-back space is the primary layout constraint. The leaf retracts to one side, requiring an unobstructed boundary at least equal to the gate width plus approximately 500mm for the motor housing. On many Kent properties this space exists naturally as a boundary wall, close-board fence, or established hedge line. Where it does not, a biparting configuration divides the gate into two leaves travelling in opposite directions, halving the run-back needed on each side.",
    ],
    benefits: [
      { title: 'Handles Kent Gradients Without Compromise', desc: 'The North Downs escarpment and the rolling Wealden clay produce driveways that defeat standard swing gate geometry. A cantilever sliding gate clears the gradient entirely, and a ground-track system only requires a level base along the boundary rather than a flat driveway.' },
      { title: 'Stronger Engineering on Wide Openings', desc: 'Wide swing leaves concentrate enormous leverage at the hinge point. A sliding gate distributes load along the full length of the track. For Kent openings above 5 metres, the structural case for sliding over swing is straightforward.' },
      { title: 'Clean Footprint on Short Approaches', desc: 'When open, the leaf sits flat against the boundary with nothing projecting into the driveway. This matters on North Kent commuter belt properties and Maidstone suburban driveways where the approach from the road is short.' },
      { title: 'Resilient Drive Mechanism', desc: 'The rack-and-pinion system that drives a sliding gate is mechanically simple and well proven. Kept clean and lubricated annually, it runs reliably for a decade or more without major component replacement.' },
    ],
    candidateIntro: "A sliding gate is likely the right specification for your Kent property if:",
    candidates: [
      "Your driveway drops or climbs steeply from the road, making swing gate clearance impractical without significant hinge engineering",
      "The approach from the road is short and swing leaves would block parked vehicles, pedestrians, or the road itself",
      "The driveway entrance exceeds 5 metres and structural load distribution matters as much as appearance",
      "A clear run of boundary wall, fence, or hedge at least as wide as the proposed gate exists on one side",
      "The property style suits a contemporary gate that sits flat against the boundary when retracted",
    ],
    process: [
      { title: 'Site Assessment and Layout Planning', desc: 'The installer measures the opening, checks gradient, confirms run-back availability on both sides, and determines whether ground-track or cantilever suits the site.' },
      { title: 'Foundation and Track Preparation', desc: 'The concrete track bed is excavated and poured. Electrical conduit for the motor supply and any intercom cabling is laid before the surface is reinstated.' },
      { title: 'Gate Hanging and Drive Installation', desc: 'Track or cantilever rail is set and levelled, the gate leaf is positioned and adjusted, the motor and drive rack are fitted, and photocell sensors are mounted and wired.' },
      { title: 'Commissioning and Handover', desc: 'Travel endpoints are calibrated, safety sensor response is verified to BS EN 12453, remote handsets and any smartphone access are programmed, and the manual release is demonstrated.' },
    ],
  },
  'electric-swing': {
    intro: [
      "Swing gates remain the most frequently installed gate type on detached Kent properties, and for sound reasons. A pair of leaves opening symmetrically as you arrive delivers a visual statement that a single sliding panel does not quite replicate. The format is mature: the motor technology, hinge engineering, and safety systems are all well understood, which means the installer population capable of executing the job reliably is larger than for any other gate type.",
      "The motor specification defines the character of the entrance as much as the gate material. Underground motors sit in a chamber below the post and are completely hidden when the gate is closed, producing an uncluttered entrance that reads as architecture rather than equipment. This is the standard specification across the West Kent premium market in Sevenoaks, Tunbridge Wells, and Westerham. Ram-arm motors fix to the rear faces of gate and post, visible from inside the property. They are easier to service, cost less, and work well on retrofit projects where existing post foundations cannot accommodate excavation.",
      "Clearance is the suitability test. Each gate leaf must complete its full 90-degree arc without hitting vehicles, steps, raised borders, or anything else within the sweep path. Kent driveways that slope toward the house, common along the North Downs ridge and through the Wealden hills, add a further consideration: the bottom edge of the leaf traces a descending path as it opens, and the motor and hinge specification must account for this. An experienced installer walks the full arc on site before committing to any specification.",
    ],
    benefits: [
      { title: 'Architectural Presence at the Entrance', desc: 'Paired gates opening from a central point create an entrance statement that a sliding leaf does not achieve. For Kent period properties, detached family homes, and any entrance designed to be noticed, swing gates are the natural format.' },
      { title: 'Lower Installed Cost on Standard Driveways', desc: 'No track foundation and less groundwork means a swing installation is typically \u00a3500 to \u00a32,000 less than an equivalent sliding system on a flat site with a standard opening width.' },
      { title: 'Concealed Motor Option for Premium Properties', desc: 'Underground motors are the expected specification in the Sevenoaks and Tunbridge Wells belt. They keep the entrance visually clean and are available on both new installations and most retrofit projects where post foundations allow.' },
      { title: 'Pedestrian Access Without Full Gate Cycle', desc: 'A half-width pedestrian leaf or integrated wicket gate allows foot access without triggering the main motor. Practical on properties with regular deliveries, visitors, or family members who walk through rather than drive.' },
    ],
    candidateIntro: "Swing gates suit most Kent residential properties where the driveway geometry allows:",
    candidates: [
      "The driveway has sufficient depth for gate leaves to open fully inward without blocking parked vehicles or the road",
      "The gradient is manageable with standard or articulated hinge engineering, or the driveway is level",
      "The opening is up to 5 metres, within the range where swing gate post loads remain structurally practical",
      "The architectural character of the property calls for paired gates opening at a central point",
      "Cost is a relevant factor and the site does not specifically demand a sliding system",
    ],
    process: [
      { title: 'Survey and Arc Clearance Check', desc: 'The installer measures the opening, walks the full swing arc checking for obstructions, assesses pillar condition and foundation depth, and confirms motor type based on gate weight, post condition, and gradient.' },
      { title: 'Post and Foundation Work', desc: 'New posts are set in reinforced concrete. Underground motor chambers are excavated and formed where specified. Conduit for power, intercom, and keypad wiring is run before surface reinstatement.' },
      { title: 'Gate Hanging and Motor Installation', desc: 'Gate leaves are hung and aligned. Motors are fitted into chambers or mounted to post faces. Photocell sensors are positioned for full arc coverage and all wiring is terminated.' },
      { title: 'Programming and Safety Handover', desc: 'Travel limits and force limits are set and tested to BS EN 12453. Remote handsets and access control devices are programmed. The manual release is demonstrated and a written commissioning record provided.' },
    ],
  },
  'wooden-gates': {
    intro: [
      "Kent has one of the largest concentrations of properties in England where a hardwood gate is not merely preferred but is the only material that belongs. Oast houses with their distinctive conical roofs dot the Wealden landscape from Paddock Wood to Tenterden. Timber-frame farmhouses and tile-hung cottages line the lanes between Cranbrook, Goudhurst, and Sissinghurst. Barn conversions occupy former agricultural buildings across the county. In each case, the material language of the property is natural, weathered, and organic. A powder-coated aluminium gate at the entrance to any of these buildings would be visually jarring. A well-specified hardwood gate continues the material conversation the property is already having.",
      "Three timber species account for the vast majority of Kent residential gate work. Iroko is the practical default: naturally durable to Use Class 3, dimensionally stable through the wet winters and dry summers of the South East, and consistent in quality. European oak brings deeper grain character and is specified where the timber itself is the design feature. It weathers to an attractive silver grey if left untreated, a finish that sits perfectly against the aged timber and Kentish ragstone found on Wealden buildings. Accoya is the modern premium option: the acetylation process modifies the timber so fundamentally that the manufacturer certifies 50-year above-ground durability. For coastal East Kent properties between Whitstable and Folkestone, where salt air accelerates the breakdown of conventional softwoods, Accoya removes material longevity from the maintenance conversation entirely.",
      "Bespoke fabrication is the standard approach for timber gates in Kent, not an upgrade. A skilled gate maker can reference the proportions of your existing gateposts, the profile of the surrounding fencing, or a specific detail from the house. The cost premium over a catalogue size is modest, and the result is a gate designed for your entrance rather than selected from a range.",
    ],
    benefits: [
      { title: 'The Right Material for Kent Rural and Heritage Properties', desc: 'Conservation areas in Canterbury, Faversham, and the Wealden villages, both National Landscapes, and properties where the planning context favours traditional materials all benefit from hardwood. Timber is frequently the specification that planning officers expect.' },
      { title: 'Bespoke Design Without Premium Cost', desc: 'Joinery skills for hardwood gate fabrication are more widely available than specialist metalworking. A one-off design matched to your property adds modest cost over a standard size and is achievable through most Kent timber gate workshops.' },
      { title: 'Privacy and Noise Reduction', desc: 'A close-boarded hardwood gate provides complete visual screening and meaningful reduction in road noise. Relevant on Kent properties fronting A-roads and in villages with through-traffic.' },
      { title: 'A Material That Improves With Age', desc: 'Oiled iroko deepens in tone over the years. Untreated oak develops a uniform silver patina that complements rural and garden settings. These are materials that gain character rather than losing it.' },
    ],
    candidateIntro: "Hardwood driveway gates are the right specification if:",
    candidates: [
      "The property is an oast house, barn conversion, farmhouse, period cottage, or any building where natural materials are architecturally correct",
      "The entrance falls within the High Weald National Landscape, the Kent Downs National Landscape, or a conservation area where traditional materials carry planning weight",
      "Privacy is a requirement and a close-boarded design suits the boundary character",
      "You are prepared to oil the gates every one to two years, or you want to specify Accoya to largely eliminate the maintenance schedule",
      "A bespoke design referencing the architectural details of your specific property is part of the brief",
    ],
    process: [
      { title: 'Design Brief and Timber Selection', desc: 'Your installer discusses the design, shows timber species samples, advises on the right species for your site exposure and maintenance preference, and confirms automation requirements before producing drawings.' },
      { title: 'Drawing Approval', desc: 'Detailed fabrication drawings are produced for your review. No timber is ordered or cut until you sign off the design.' },
      { title: 'Workshop Fabrication', desc: 'Gates are made to the approved drawings. Allow 3 to 5 weeks from confirmed order depending on species and design complexity.' },
      { title: 'Installation and Aftercare Handover', desc: 'Gates are hung on hot-dip galvanised or stainless ironmongery. The initial treatment coat is applied on site. Automation is fitted if included. A written maintenance schedule for the specified timber is handed over.' },
    ],
  },
  'metal-gates': {
    intro: [
      "Kent covers a broader metal gate market than most counties because the property stock is so varied. At one end, the Sevenoaks and Tunbridge Wells premium market produces hand-forged wrought iron entrance treatments on brick piers with gilded finials and concealed motors. At the other, a laser-cut aluminium sliding gate in anthracite powder coat is the practical choice for a modern build in Dartford, Gravesend, or the Maidstone suburbs. Between these two points sits the bulk of Kent metal gate work: mild steel fabricated to a bespoke design, hot-dip galvanised, and powder-coated to the required colour.",
      "The surface treatment is the single most important specification decision. Hot-dip galvanising is the correct protection for any steel or iron gate that will live outdoors in Kent. The fabricated gate is immersed in molten zinc, bonding zinc to every surface including hollow section interiors, weld lines, and cut edges. The powder coat goes over the zinc. If the powder coat is chipped at any point in the gate's life, it exposes zinc rather than bare steel, and the zinc protects through a sacrificial mechanism. Coastal East Kent properties face additional corrosion pressure from airborne salt, and installers working between Whitstable and Folkestone should specify marine-grade polyester powder coat or recommend aluminium as the zero-corrosion alternative.",
      "Design flexibility in fabricated metal is substantial. Laser cutting produces intricate patterns, house names, and geometric motifs from flat plate with precision that hand fabrication cannot replicate. Traditional wrought iron profiles with curved heads, spear finials, and scrollwork are produced by specialist blacksmiths and widely specified on period properties in the Canterbury and Sevenoaks conservation areas. Most fabricators in our Kent network produce CAD drawings for approval, with 3D renders standard on larger projects.",
    ],
    benefits: [
      { title: 'Twenty-Year-Plus Durability When Correctly Specified', desc: 'A galvanised and powder-coated steel gate needs no significant surface work for two decades. Aluminium has no corrosion mechanism at all and carries an indefinite functional life with zero additional treatment.' },
      { title: 'Serious Physical Security', desc: 'Heavy-gauge steel or wrought iron on reinforced foundations provides a level of physical resistance that timber cannot match. A genuine deterrent against forced entry when combined with correct hinge specification and quality locks.' },
      { title: 'Total Design Freedom', desc: 'From reproduction Georgian ironwork to perforated contemporary panels, from laser-cut family crests to minimal horizontal bar, metal fabrication handles any brief while maintaining full structural strength.' },
      { title: 'Near-Zero Maintenance for Decades', desc: 'Once the galvanising and powder coat are intact, the maintenance requirement is an annual wash and a visual check of the finish. That is the full commitment for the first twenty years.' },
    ],
    candidateIntro: "Metal driveway gates are the right specification if:",
    candidates: [
      "Security is a primary driver and you need the strongest available physical barrier at the entrance",
      "You want a gate that demands no maintenance schedule beyond an annual wash for the next two decades",
      "The design calls for ornate ironwork, laser-cut personalisation, or a precision-cut contemporary aesthetic",
      "Your property sits in a Canterbury or Sevenoaks conservation area where heritage metalwork is expected",
      "The entrance scale or the character of the property suits wrought iron and the budget supports it",
    ],
    process: [
      { title: 'Design Consultation and CAD Drawings', desc: 'Your installer reviews portfolio examples, discusses material, profile, and colour, and produces CAD drawings for approval. 3D renders available on complex projects.' },
      { title: 'Fabrication and Surface Treatment', desc: 'The gate is fabricated, shot-blasted, hot-dip galvanised, and powder-coated in your RAL colour. Marine-grade powder coat for coastal Kent. Allow 3 to 6 weeks from drawing approval.' },
      { title: 'Installation and Post Assessment', desc: 'Gate is hung on new or existing posts. Foundations inspected and reinforced if required. Automation and access control fitted and wired.' },
      { title: 'Commissioning and Handover', desc: 'Travel limits set, safety stops tested to BS EN 12453, all access devices programmed, manual release demonstrated. Written warranties for gate and automation provided separately.' },
    ],
  },
  'automated-systems': {
    intro: [
      "Automation retrofits consistently account for more enquiries than any other project type across the Kent network. The scenario repeats across the county: a homeowner with manual gates that are structurally sound, visually right for the property, and capable of another twenty years, who has run out of patience with climbing out of the car every morning. The retrofit leaves the gates untouched. It addresses post condition, hinge alignment, and foundation adequacy, then adds the motor, safety systems, and access control that transform the daily experience.",
      "Motor choice on a retrofit follows the same logic as a new installation, with one additional constraint: the existing posts may not accommodate underground chambers without structural compromise. Where posts sit in adequate concrete with clearance at the base, underground motors are achievable and are the standard request from West Kent homeowners in Sevenoaks and Tunbridge Wells. Where post foundations are shallow or the surrounding ground is congested, a ram-arm system mounted on the face is the reliable alternative. A good installer makes this call honestly at the survey rather than defaulting to the higher-cost option.",
      "The access control layer is where the retrofit delivers benefits the manual gates never offered. A video intercom with a camera at the entrance and a smartphone app gives real-time visibility of every caller from anywhere. A proximity reader at the post detects a fob in the approaching vehicle and opens the gate hands-free. GSM and Wi-Fi modules connect the system to smart home platforms. For homeowners in the Sevenoaks and Tunbridge Wells belt where vehicle theft from driveways is a documented concern, a closed automated gate with video recording provides a genuine security layer.",
    ],
    benefits: [
      { title: 'Preserve Your Existing Gates', desc: 'Where the gates are in good condition and the right look for the property, automation adds electric operation without the cost and lead time of new gate fabrication.' },
      { title: 'Underground Motors on Most Kent Retrofits', desc: 'The preference for concealed motors in the West Kent market is well established. Most retrofit sites can accommodate underground installation with manageable additional work.' },
      { title: 'Full Smart Home and Video Access', desc: 'Video intercom, proximity readers, keypad entry, and integration with Google Home, Amazon Alexa, and Apple HomeKit are all available as retrofit additions.' },
      { title: 'BS EN 12453 Safety Compliance', desc: 'Every retrofit is commissioned to the same standard as a new installation. Photocells, safety edges, force limits, and auto-reverse all tested and documented at handover.' },
    ],
    candidateIntro: "A gate automation retrofit makes sense if:",
    candidates: [
      "You have existing manual gates that are structurally sound and correctly hung on posts with adequate foundations",
      "The gates suit the property and new fabrication is not the priority",
      "The daily inconvenience of manual operation has reached the point where the investment is justified",
      "Vehicle security matters and a closed automated gate adds a meaningful deterrent",
      "Smart home integration and remote management are part of the brief alongside basic electric operation",
    ],
    process: [
      { title: 'Structural and Post Assessment', desc: 'The installer checks gate weight, hinge condition, post alignment, and foundation depth. Any remedial work is identified and quoted separately before motor equipment arrives.' },
      { title: 'Motor and Access Control Specification', desc: 'Motor type and torque are confirmed based on the weight assessment. Access control is specified to your requirements. Everything is agreed in writing before equipment is ordered.' },
      { title: 'Installation Day', desc: 'Motors fitted, underground chambers excavated where specified, photocells and safety edges positioned, intercom and keypad cabling run to the control board.' },
      { title: 'Commissioning and Handover', desc: 'Safety sensor response tested to BS EN 12453 with force measurement documented. Travel limits calibrated. All access devices programmed. Manual release demonstrated. Written declaration of conformity provided.' },
    ],
  },
  'gate-repair': {
    headings: {
      specification: 'Common Electric Gate Faults in Kent',
      benefits: 'Points to Agree Before a Repair',
      areas: 'Gate Repairs Across Kent',
      candidates: 'Signs Your Gate Needs a Repair or Service',
      process: 'Stages of a Gate Repair Visit',
      faqs: 'Electric Gate Repair FAQs',
    },
    intro: [
      `Electric gate failures across Kent follow predictable patterns. Motor gearboxes wear out from too little lubrication or from being undersized for the gate. Control boards fail when moisture reaches the electronics through a poorly sealed housing, and underground motors in chambers that do not drain are a common weak point.Photocell pairs drift out of line after a knock from a car or frost heave, and the gate then stops with nothing in its path. Hinges that were never adjusted properly at installation let a leaf drop until the motor stalls trying to push it. On coastal properties from Whitstable round to Folkestone, salt can also corrode control board contacts, relay switches, hinges and sliding gate tracks.`,
      `Whether a fault is fixed on the first visit usually depends on parts. The motors most often fitted on Kent driveways are FAAC, BFT, CAME, Nice and Beninca. Unbranded or imported motors are harder to repair: when one fails, replacement parts may not exist in the UK supply chain or may have to come from abroad, which can turn a simple repair into a new motor. Give the make and model from the motor label when you request a repair quote, so the engineer can bring the likely parts.`,
      `Regular servicing is the cheapest route to a reliable gate. Gate Safe recommends [a service at least every six months](https://www.gate-safe.org/how-often-should-automatic-gates-be-maintained-or-serviced/) by a trained installer. A service visit catches motor wear, dry hinges and bearings, safety sensor drift and a tired backup battery while each is still a small adjustment. Left until the gate breaks down, the same faults bring a callout, a bigger repair and a spell of opening the gate by hand, which is the inconvenience the automation was meant to remove.`,
    ],
    sections: [
      {
        heading: 'Gates That Open Then Stop or Will Not Close',
        paragraphs: [
          `A gate that starts to move and then stops, or reverses part way, is usually reacting to its safety system rather than failing outright. Manufacturers' fault lists name three usual causes: a photocell that is blocked, dirty or knocked out of line; a limit switch that has failed or drifted; and something physically in the way, such as gravel in a sliding gate track or a leaf that has dropped onto the drive. A gate that opens normally but will not close belongs to the same family of faults, because the closing photocells or a safety edge are telling the control board that something is in the opening.`,
          `Wiping the photocell lenses and clearing the track are fair checks for an owner. Bridging out a photocell or switching off a safety device to get the gate moving is not, because it removes the protection against the gate closing on a person or a car. If the gate still stops once the lenses and track are clean, an engineer will test each safety device in turn, check the limit settings and look for a mechanical bind before replacing anything.`,
        ],
      },
      {
        heading: 'Remote Control Faults',
        paragraphs: [
          `Remote faults are worth narrowing down before anyone visits. If one handset works and another does not, the fault is in that handset, usually a flat battery or a handset that has lost its pairing with the receiver, and re-pairing is a quick job. If no handset works but the gate still runs from a keypad, key switch or intercom, the receiver or its aerial is the suspect. If nothing at all moves the gate, the problem lies further back in the power supply, a fuse, the control board or the motor. Telling the engineer which of these you are seeing shortens the diagnosis.`,
        ],
      },
      {
        heading: 'Power Cuts, Battery Backup and the Manual Release',
        paragraphs: [
          `In a power cut, a gate without battery backup stops where it is. Every automated gate should have a manual release that disconnects the motor so the leaf can be moved by hand, and the key for it belongs somewhere you can reach in the dark. Where a backup battery is fitted, it keeps the gate running for a limited number of cycles, and an old battery holds less charge, so it should be checked at every service.`,
          `Some control boards need to relearn their travel limits when the power returns, so a gate that runs slowly or stops short straight after [a power cut](/blog/electric-gates-in-a-power-cut/) may not be faulty at all. A gate left on manual will not move under power either, so lock the release again before you request a repair.`,
        ],
      },
      {
        heading: 'Salt Air Damage on Coastal Gates',
        paragraphs: [
          `Kent has a long coastline, and salt in the air can corrode gates near it.The Galvanizing Association says its C5-M marine corrosion values match the BS EN ISO 9223 classification, and that some coastal sites are more corrosive still, so painting galvanised steel in those places needs special precautions. In [Thanet](/location/thanet/), which has the sea on three sides, and along the seafront at [Folkestone](/location/folkestone/), salt can corrode gates set back from the beach as well as those on it.`,
          `For a repair, that means looking beyond the motor. Salt can corrode hinge pins and bolts, the rack and rollers of a sliding gate and the contacts on the control board, and it can leave a film on photocell lenses, so these are the coastal faults to check for, along with chipped coating on the bottom rail. A repair that replaces a motor but leaves a seized hinge in place leaves the new motor straining against it. Where the steel itself is rusting through its coating, [galvanised steel under a marine-grade coat](/blog/coastal-gate-corrosion-protection/) or aluminium is the longer-term answer, and that is a replacement decision rather than a repair.`,
        ],
      },
      {
        heading: 'Force Testing and Safety Edges After a Repair',
        paragraphs: [
          `Any repair that touches the motor, the control board or the safety devices changes how the gate behaves, so the gate should be tested before the engineer leaves. HSE says powered gates need to be maintained to remain safe, and that where a gate relies on force limitation, the force has to be measured objectively with a test instrument along the lines of EN 12445 rather than judged by hand. BS EN 12453:2017+A1:2021 is the current edition of the standard at the centre of [electric gate safety regulations](/blog/electric-gate-safety-regulations-uk/). HSE notes that the 2017 editions replaced the older standards but were not intended to be applied retrospectively to existing gates, and that meeting the standard alone does not satisfy the Supply of Machinery (Safety) Regulations 2008.`,
          `Passing a force test is not the whole story. In November 2026 Gate Safe warned that a gate can pass a force test and still be unsafe, because force is measured at set points and does not capture shearing or drawing-in hazards, and on a swing gate the force rises towards the hinge. Its advice is to start from a risk assessment, add non-contact devices such as photocells, and run the gate at the minimum force that works. Safety edges that are split or crushed, and photocells that have been knocked out of position, are worth replacing as part of a repair rather than left for the next service.`,
        ],
      },
      {
        heading: 'Repairs on a Gate Another Firm Installed',
        paragraphs: [
          `A gate fitted by another firm, or by a firm that has since closed, can still be repaired. HSE guidance is that simple servicing and the replacement of parts do not need a new conformity assessment, though a significant modification may. The duties under the Supply of Machinery (Safety) Regulations 2008 fall mainly on the Responsible Person who assembled or first supplied the gate, usually the manufacturer or installer, but anyone who repairs a gate must leave it safe. The original commissioning record, the motor make and model, and any earlier service reports all help, because they show how the gate was set up.`,
        ],
      },
      {
        heading: 'Owner Duties and Service Records',
        paragraphs: [
          `Homeowners with a private gate fall outside health and safety law, but HSE still strongly recommends regular checks, and Gate Safe points out that the owner remains liable if the gate hurts someone. Landlords and managing agents have ongoing duties set out in [HSE guidance on powered gates](https://www.hse.gov.uk/work-equipment-machinery/powered-gates/responsibilities.htm). In both cases, a record of each service, repair and force test is the simplest way to show the gate has been looked after, and a repair report belongs in that record as much as a service sheet does.`,
        ],
      },
      {
        heading: 'Repair or Replacement',
        paragraphs: [
          `Repair is the obvious choice when the fault is a sensor, a hinge, a remote or a control board and the gate itself is sound. Replacement starts to make sense when parts for the motor are no longer made, when the same component keeps failing, or when the gate is out of square, rusted through or too heavy for the motor driving it. In those cases a new motor on the existing gate, or a complete [automated gate system](/services/automated-gate-systems/), may cost less over the following years than a run of repairs.`,
          `If the gate is replaced rather than repaired, the new one must not open outwards onto the road or pavement without the highway authority's consent. Under section 153 of the Highways Act 1980 the authority can serve notice requiring an outward-opening gate on a street to be altered, and failing to comply within eight days is an offence carrying a level 1 fine.`,
        ],
      },
    ],
    benefits: [
      { title: 'Priority for a Gate Stuck Open', desc: 'A gate stuck open that cannot be secured is the urgent case. Say so when you request a repair quote, and ask whether the engineer can attend the same day or first make the gate safe in the closed position.' },
      { title: 'A Written Diagnosis Before Work Starts', desc: 'Ask for the fault to be explained and the repair quoted in writing before any work is carried out. That lets you weigh a repair against a replacement part or a new motor, with no charges you did not agree to.' },
      { title: 'Spares for the Motor on Your Gate', desc: 'Give the motor make and model when you ask for a quote. An engineer who carries parts for FAAC, BFT, CAME, Nice or Beninca can often finish the job on the first visit when the right part is on the van.' },
      { title: 'A Service Plan and a Written Record', desc: 'A service plan books the visits so they are not left to memory, and the report from each visit, including the force readings, builds the record that shows the gate has been kept safe.' },
    ],
    areasIntro: 'Repair and servicing enquiries are taken from the whole county. These are the main towns they come from',
    candidateIntro: "Request a repair quote or book a service if:",
    candidates: [
      "The gate opens then stops part way, reverses for no clear reason, or will not close at all",
      "One remote works and another does not, or the gate ignores every handset",
      "The gate is stuck open and cannot be secured closed using the manual release",
      "The gate is grinding, scraping or running more slowly than it used to",
      "A hinge has visible play, or the gate leaf is dropping or no longer meets the closing post",
      "Salt has left rust on the hinges, track or motor brackets of a gate near the coast",
      "The gate has not been serviced in the last six months, the interval Gate Safe recommends",
    ],
    candidateOutro: 'Before the visit, note what the gate does and when it started: whether it stops at the same point every time, whether the fault began after a storm, a power cut or a knock from a car, and what the motor label says. That detail shortens the diagnosis.',
    process: [
      { title: 'Callout and Fault Diagnosis', desc: 'The engineer checks the power supply, control board, motor, safety devices, drive mechanism, hinges and gate structure, then explains the fault and quotes the repair in writing before work starts.' },
      { title: 'First-Visit Repair Where Possible', desc: 'If the fault can be fixed with parts on the van, the repair is done on the spot and the whole system is tested before the engineer leaves.' },
      { title: 'Parts Order and Return Visit', desc: 'Where a part has to be ordered, the gate is left safe, usually closed and on manual release, and a return visit is booked once the part arrives.' },
      { title: 'Force Test and Written Report', desc: 'After the repair, the travel limits, safety devices, backup battery and access devices are tested, the closing force is measured where the gate relies on force limitation, and the results go in a written report.' },
    ],
    costs: {
      heading: 'Repair Costs and What a Visit Includes',
      paragraphs: [
        'A gate repair quote usually has three parts: a callout and diagnostic charge, labour, and parts. The parts move the total most. Cleaning and realigning a photocell costs far less than a new control board or motor, and a part that has to be ordered adds a second visit. Ask for the callout charge before the visit and for the repair to be quoted in writing after the diagnosis, and treat any figure given before anyone has seen the gate as a guide only.',
        'A service plan is priced separately from repairs. When comparing plans, check how many visits a year are included, whether force testing is part of every visit, and whether callouts or labour for faults between visits are covered or charged on top.',
      ],
      includesHeading: 'What a Repair or Service Visit Should Include',
      includes: [
        'Fault diagnosis covering the power supply, control board, wiring and motor',
        'Tests of every safety device, including photocells and safety edges',
        'Closing force measured with a test instrument where the gate relies on force limitation',
        'Inspection and lubrication of hinges, gearboxes, rollers and any sliding gate track',
        'Checks on the backup battery and the manual release',
        'Remote handsets, keypads and intercoms tested and re-paired where needed',
        'A written report of the faults found, the work done and the test results',
      ],
    },
    generalFaqs: false,
  },
};


// Keyword-led H1 per service, matching the page titles.
const SERVICE_H1: Record<string, string> = {
  'electric-sliding-gates': 'Electric Sliding Gates in Kent',
  'electric-swing-gates': 'Electric Swing Gates in Kent',
  'wooden-driveway-gates': 'Wooden Driveway Gates in Kent',
  'metal-driveway-gates': 'Metal and Wrought Iron Driveway Gates in Kent',
  'automated-gate-systems': 'Automatic and Electric Gates in Kent',
  'gate-repair-and-maintenance': 'Electric Gate Repair in Kent',
};

const MAIN_TOWNS: [string, string][] = [['sevenoaks', 'Sevenoaks'], ['tunbridge-wells', 'Tunbridge Wells'], ['maidstone', 'Maidstone'], ['canterbury', 'Canterbury'], ['ashford', 'Ashford'], ['whitstable', 'Whitstable'], ['dartford', 'Dartford'], ['medway', 'Medway']];

export default function ServicePage({ params }: { params: { serviceSlug: string } }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const service = getServiceBySlug(params.serviceSlug);
  if (!service) notFound();
  const content = serviceContent[service.id] || serviceContent['electric-swing'];
  const serviceHeading = SERVICE_H1[service.slug] ?? `${service.title} in Kent`;
  const relatedPosts = (serviceRelatedPosts[service.slug] ?? [])
    .map(slug => blogArticles.find(b => b.slug === slug))
    .filter((b): b is NonNullable<typeof b> => Boolean(b) && !b?.draft);
  const combinedFaqs = [...(service.faqs || []), ...(content.generalFaqs === false ? [] : FAQS_SERVICES)];
  const headings = content.headings ?? {};

  return <>
    <LeadFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    <Header onOpenModal={() => setIsModalOpen(true)} />
    <main id="main-content" className="subpage service-detail">
      <section className="service-opening">
        <div className="container-width">
          <Breadcrumbs tone="dark" items={[{ label: 'Gate Types', href: '/services/' }, { label: service.title }]} />
          <div className="service-opening-label"><p className="eyebrow">Driveway gates / Kent</p><a href="#service-enquiry">Get free quotes</a></div>
          <h1>{serviceHeading.replace(/ in Kent$/, '')} <span>in Kent</span></h1>
          <div className="service-opening-summary"><p>{service.description}</p><a className="text-link" href="#service-details">Explore the specification</a></div>
          <figure className="service-featured-image">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={service.image} alt={service.title + ' in Kent'} width={1408} height={768} fetchPriority="high" />
            <figcaption><span>{service.title}</span><span>Enquiries taken across all of Kent</span></figcaption>
          </figure>
        </div>
      </section>
      <section id="service-enquiry" className="service-enquiry container-width" aria-label="Request gate quotes">
        <HeroLeadForm service={service.title} layout="wide" />
      </section>
      <div id="service-details" className="container-width detail-layout">
        <article className="service-body">
          <section className="detail-section service-specification"><div><p className="eyebrow">The specification</p><h2>{headings.specification ?? `${service.title}: What You Need to Know`}</h2></div><div className="reading-copy">{content.intro.map(p => <p key={p}>{renderInline(p)}</p>)}</div></section>
          {content.sections?.map(s => <section key={s.heading} className="detail-section"><h2>{s.heading}</h2><div className="reading-copy">{s.paragraphs.map(p => <p key={p}>{renderInline(p)}</p>)}</div></section>)}
          <section className="detail-section"><h2>{headings.benefits ?? `Benefits of ${service.title}`}</h2><div className="benefit-list">{content.benefits.map(b => <div key={b.title}><h3>{b.title}</h3><p>{b.desc}</p></div>)}</div></section>
          <section className="detail-section"><h2>{headings.areas ?? `${service.title} Across Kent`}</h2><p>{content.areasIntro ?? 'Installers cover the whole county. These are the main towns enquiries come from'}, or <Link href="/location/" className="inline-link">see every area covered</Link>.</p><div className="town-link-list">{MAIN_TOWNS.map(([slug, town]) => <Link key={slug} href={`/location/${slug}/`}>{town}</Link>)}</div></section>
          <section className="detail-section"><h2>{headings.candidates ?? `Are ${service.title} Right for Your Property?`}</h2><p>{content.candidateIntro}</p><ul className="specification-list">{content.candidates.map(c => <li key={c}>{c}</li>)}</ul><p>{content.candidateOutro ?? 'A site survey is always the right starting point. Your installer will assess the driveway, check planning position if relevant, and give you a firm recommendation based on what the site actually allows.'}</p></section>
          <section className="detail-section"><h2>{headings.process ?? 'The Installation Process'}</h2><ol className="installation-process">{content.process.map(step => <li key={step.title}><h3>{step.title}</h3><p>{step.desc}</p></li>)}</ol></section>
          {content.costs
            ? <section className="detail-section subpage-pricing"><h2>{content.costs.heading}</h2><div className="reading-copy">{content.costs.paragraphs.map(p => <p key={p}>{renderInline(p)}</p>)}</div><div className="price-inclusions"><h3>{content.costs.includesHeading}</h3><ul className="specification-list">{content.costs.includes.map(item => <li key={item}>{item}</li>)}</ul></div></section>
            : <PricingSection serviceId={service.id} serviceName={service.title} />}
          <FAQ faqs={combinedFaqs} title={headings.faqs ?? `${service.title} FAQs`} />
        </article>

      </div>
      {relatedPosts.length > 0 && <section className="related-guides container-width"><p className="eyebrow">Guides &amp; Articles</p><h2>{service.title} guides and advice</h2><div className="guide-grid">{relatedPosts.map(post => <GuideCard key={post.slug} article={post} />)}</div></section>}
    </main>
    <Footer />
  </>;
}
