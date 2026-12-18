export type ListingStatus = "available" | "pending" | "sold";

export type Listing = {
  id: string;
  title: string;
  /** Display price, e.g. "$450" or "Make an offer". */
  price: string;
  status?: ListingStatus;
  condition?: string;
  location?: string;
  /** Plain text, or simple HTML such as <br/> for line breaks. */
  description?: string;
  /** File in /public, e.g. "/listings/bumper.jpg". */
  image?: string;
  /** Facebook Marketplace listing URL. */
  url: string;
};

// Add a listing by copying the shape below into the array.
// {
//   id: "series-bumper",
//   title: "Series IIA front bumper",
//   price: "$180",
//   status: "available",
//   condition: "Used — good",
//   location: "Houston, TX",
//   description: "Original bumper, light surface rust. Pickup in the Heights.",
//   image: "/listings/bumper.jpg",
//   url: "https://www.facebook.com/marketplace/item/...",
// },

export const listings: Listing[] = [
  {
    id: "tuffy-stereo-console-kit",
    title: "Tuffy Stereo Console Kit - Black - Series & Defender",
    price: "$250",
    status: "available",
    condition: "Used — Like New",
    location: "Houston, TX",
    description:
      'This convenient 16-gauge steel security console has 2 compartments, a separate compartment for mounting a stereo, CB Radio, or other electronic equipment, and a lockable rear storage space lined with a rubber floor mat. The spacious rear compartment accommodates a CD changer, tools, and other valuables.<br/><br/>Exterior Dimensions: 24"L (includes cup holder), 12 1/2" W, 18 1/2 "H (includes 4" mounting bracket), 3 1/2" Holes for drinks.<br/><br/>Interior Dimensions: Rear Compartment: (Length is Tapered) 12" L (top) 16" L (bottom), 12" W, 12" H.<br/><br/>Stereo Compartment: (All sizes) Comes pre-cut for DIN Mount stereo 2 1/8" L, 7 1/4" W, 7" D, 67 Degree Angle (Stereo Not Included).<br/><br/>Model #: RNA1700',
    image: "/shop/tuffy-stereo-console-kit.jpg",
    url: "https://www.facebook.com/share/1BoSTAvZbZ/",
  },
  {
    id: "genuine-land-rover-tube-track-rod-wheel-wheel-defender",
    title: "Genuine Land Rover Tube Track Rod Wheel-Wheel Defender",
    price: "$80",
    status: "available",
    condition: "Used — Good",
    location: "Houston, TX",
    description:
      "Fits Land Rover Defender. Track rod ends are worn but still work. Model #:  RNE448<br/></br/>I do have a pair of brand new, in the box, Lemforder Track Rod End LH and RH sold separately for $60.<br/><br/>Tube Track Rod only: $80<br/>The whole assembly: $140<br/><br/>The genuine assembly sells for $425 brand new.",
    image: "/shop/tube-track-rod.jpg",
    url: "https://www.facebook.com/share/19zEPp7d2A/",
  },
  {
    id: "genuine-land-rover-drop-arm-with-ball-joint-for-lhd-power-steering-box",
    title:
      "Genuine Land Rover Drop Arm with Ball Joint for LHD Power Steering Box",
    price: "$120",
    status: "available",
    condition: "Used — Good",
    location: "Houston, TX",
    description:
      "Genuine Land Rover Drop Arm with Ball Joint for LHD Power Steering Box. Used but in good condition. I upgraded to the newer Discover straight Drop Arm.<br/><br/>Model #:  RNL670<br/><br/>Fits: Defender LHD 1983-2016",
    image: "/shop/drop-arm-ball-joint.jpg",
    url: "https://www.facebook.com/share/1EMjnx8qcX/",
  },
  {
    id: "land-rover-discovery-1-defender-classic-steering-tie-rod-end-set-rh-lh-lemforder",
    title:
      "Land Rover Discovery 1 Defender Classic Steering Tie Rod End Set RH LH Lemforder",
    price: "$120",
    status: "available",
    condition: "New",
    location: "Houston, TX",
    description:
      "Brand new in the original box, set of 4 track rod ends LH and RH for Land Rover Discovery and Defender.<br/><br/>Part numbers:<br/>RTC5870G (LH Thread)<br/>RTC5859G (RH Thread)",
    image: "/shop/steering-tie-rod-end-set.jpg",
    url: "https://www.facebook.com/share/1GxEBTwALR/",
  },
  {
    id: "genuine-land-rover-drag-link-tube-and-crossrod-eye-end-lhd-defender",
    title:
      "Genuine Land Rover Drag link tube and Crossrod Eye End LHD Defender",
    price: "$300",
    status: "available",
    condition: "Used — Good",
    location: "Houston, TX",
    description:
      "Genuine Land Rover Drag Link Tube - Steering Box to Swivel Ball Defender. Model #: ANR2860<br/><br/>Genuine Land Rover Crossrod Eye End Defender LHD. Model #:  RNE442<br/><br/>Both used and in good condition. No bends whatsoever. I upgraded to a heavy-duty steel kit.<br/><br/>Drag link sells for around $280 new. <br/>Crossrod Eye End goes for $375 new. <br/><br/>Drag link sold separately for $120<br/>Crossrod sold separately for $180<br/><br/>I also have two brand new, in the box, Lemforder Track rod ends available in another listing if needed.",
    image: "/shop/drag-link-tube-crossrod-eye-end.jpg",
    url: "https://www.facebook.com/share/1Cmfncadsf/",
  },
  {
    id: "defender-300tdi-egr-duct-air-cleaner-turbo",
    title: "Duct Air Cleaner/ Turbo Defender 300TDI with EGR",
    price: "$400",
    status: "available",
    condition: "Used — Good",
    location: "Houston, TX",
    description:
      "Defender 300Tdi with EGR Duct-air cleaner to hose turbochager (from VIN MA939976).<br/><br/>Genuine Land Rover part. Used but in good condition. No issues with it. Just a quick clean that’s all you need. I upgraded to a silicone hose.<br/><br/>New listing goes for about $850.",
    image: "/shop/duct-air-cleaner.jpg",
    url: "https://www.facebook.com/share/1GUvubBsXo/",
  },
  {
    id: "land-rover-defender-and-series-rear-door-fixed-spare-wheel-carrier",
    title: "Land Rover Defender and Series Rear Door Fixed Spare Wheel Carrier",
    price: "$60",
    status: "available",
    condition: "Used — Good",
    location: "Houston, TX",
    description:
      "Replaces: 333446, MRC1210<br/>Rear fixed spare wheel carriers for Defender and Series.",
    image: "/shop/rear-door-fixed-spare-wheel-carrier.jpg",
    url: "https://www.facebook.com/share/1Etcjc9Lf5/",
  },
];
