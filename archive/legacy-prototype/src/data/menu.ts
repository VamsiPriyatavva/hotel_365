export type DietType = "veg" | "non-veg";
export type SpiceLevel = "mild" | "medium" | "hot" | "fiery";

export interface MenuCategory {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  teluguLabel: string;
  description: string;
  image: string;
  highlightTag: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  diet: DietType;
  spice: SpiceLevel;
  serves: string;
  prepTime: string;
  description: string;
  ingredients: string[];
  pairing: string;
  image: string;
  badges?: string[];
  featured?: boolean;
  availableTime?: string;
}

export const RESTAURANT_INFO = {
  name: "Sneha Family Restaurant",
  shortName: "Sneha",
  tagline: "Authentic Andhra Dining & Catering",
  city: "Singarayakonda",
  address: "NH-16 Main Road, Near Old Bus Stand, Singarayakonda, Prakasam Dist., AP 523101",
  hoursLabel: "Open Daily · 11:00 AM – 11:00 PM",
  shortHours: "11 am – 11 pm",
  phone: "+91 98480 42150",
  cateringPhone: "+91 98480 42151",
  email: "namaste@snehafamilyrestaurant.in",
  established: "Est. 2012",
  googleMapsUrl: "https://maps.google.com/?q=Singarayakonda+Andhra+Pradesh",
} as const;

// Verified free-to-use high-resolution Unsplash food photography
const PHOTOS = {
  biryaniPot:
    "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=1000&q=80",
  biryaniPlatter:
    "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=1000&q=80",
  thaliMeals:
    "https://images.unsplash.com/photo-1666251368166-0dbc08a6f858?auto=format&fit=crop&w=1000&q=80",
  tandooriFry:
    "https://images.unsplash.com/photo-1727280376746-b89107a5b0df?auto=format&fit=crop&w=1000&q=80",
  paneerTikka:
    "https://images.unsplash.com/photo-1698555756393-f04971cc2483?auto=format&fit=crop&w=1000&q=80",
  curryBowl:
    "https://images.unsplash.com/photo-1742599361498-79824d24e355?auto=format&fit=crop&w=1000&q=80",
  curryNaan:
    "https://images.unsplash.com/photo-1762922425226-8cfe6987e7b0?auto=format&fit=crop&w=1000&q=80",
  masalaDosa:
    "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=1000&q=80",
  mysoreDosa:
    "https://images.unsplash.com/photo-1708146464361-5c5ce4f9abb6?auto=format&fit=crop&w=1000&q=80",
  idliPlate:
    "https://images.unsplash.com/photo-1741376509047-66dae5df90f9?auto=format&fit=crop&w=1000&q=80",
  samosaTray:
    "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1000&q=80",
  snackThali:
    "https://images.unsplash.com/photo-1708782340355-78977df48202?auto=format&fit=crop&w=1000&q=80",
  indianSpread:
    "https://images.unsplash.com/photo-1773419808002-bab9e1f840a0?auto=format&fit=crop&w=1000&q=80",
  gulabJamun:
    "https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=1000&q=80",
} as const;

export const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: "biryanis",
    slug: "biryanis",
    name: "Dum Biryanis",
    shortName: "Biryanis",
    teluguLabel: "దమ్ బిర్యానీలు",
    description: "Long-grain basmati slow-sealed over saffron, caramelized onions, and house masala.",
    image: PHOTOS.biryaniPot,
    highlightTag: "House Icon",
  },
  {
    id: "thalis",
    slug: "thalis",
    name: "Andhra Meals & Thalis",
    shortName: "Meals & Thalis",
    teluguLabel: "ఆంధ్ర భోజనం",
    description: "Traditional banana-leaf bhojanam served with hot ghee, pappu, pachadi, and pickles.",
    image: PHOTOS.thaliMeals,
    highlightTag: "Unlimited Rice",
  },
  {
    id: "starters",
    slug: "starters",
    name: "Starters & Vepudu",
    shortName: "Starters",
    teluguLabel: "వేపుళ్లు",
    description: "Crisp roasted Guntur chili fries, curry-leaf tosses, and smoky tandoor plates.",
    image: PHOTOS.tandooriFry,
    highlightTag: "Fiery & Crisp",
  },
  {
    id: "curries",
    slug: "curries",
    name: "Curries & Gravies",
    shortName: "Curries",
    teluguLabel: "కూరలు",
    description: "Slow-simmered gongura mutton, tangy Nellore fish pulusu, and creamy paneer gravies.",
    image: PHOTOS.curryBowl,
    highlightTag: "Slow-Simmered",
  },
  {
    id: "tiffins",
    slug: "tiffins",
    name: "Tiffins & Evening Snacks",
    shortName: "Tiffins",
    teluguLabel: "టిఫిన్లు",
    description: "Crisp karam dosas, pillowy idlis, and golden hot savories with fresh stone-ground chutneys.",
    image: PHOTOS.masalaDosa,
    highlightTag: "Fresh Off Tawa",
  },
  {
    id: "breads",
    slug: "breads",
    name: "Breads & Rice",
    shortName: "Breads & Rice",
    teluguLabel: "రొట్టెలు",
    description: "Flaky parottas, blistered garlic naan, and fragrant temple-style pulihora & jeera rice.",
    image: PHOTOS.curryNaan,
    highlightTag: "Clay Oven",
  },
  {
    id: "desserts",
    slug: "desserts",
    name: "Sweets & Beverages",
    shortName: "Sweets & Drinks",
    teluguLabel: "మిఠాయిలు",
    description: "Warm syrup-soaked sweets, chilled spiced buttermilk, and traditional filter coffee.",
    image: PHOTOS.gulabJamun,
    highlightTag: "Sweet Finish",
  },
];

export const MENU_ITEMS: MenuItem[] = [
  // === DUM BIRYANIS ===
  {
    id: "sneha-special-chicken-biryani",
    name: "Sneha Special Chicken Dum Biryani",
    category: "biryanis",
    price: 310,
    diet: "non-veg",
    spice: "medium",
    serves: "Serves 1–2",
    prepTime: "18 mins",
    description:
      "Our signature Singarayakonda crowd favorite: saffron-kissed basmati layered with juicy dum-cooked chicken and a generous topping of boneless spice-tossed chicken fry.",
    ingredients: ["Aged basmati", "Free-range chicken", "Saffron milk", "Mint & coriander", "House fry masala"],
    pairing: "Best enjoyed with cool cucumber raita and mirchi ka salan.",
    image: PHOTOS.biryaniPot,
    badges: ["Signature", "Bestseller"],
    featured: true,
  },
  {
    id: "hyderabadi-chicken-dum-biryani",
    name: "Kacchi Chicken Dum Biryani",
    category: "biryanis",
    price: 260,
    diet: "non-veg",
    spice: "medium",
    serves: "Serves 1",
    prepTime: "15 mins",
    description:
      "Marinated bone-in chicken sealed beneath fragrant long-grain rice with fried shallots, ghee, and whole roasted spices over a slow charcoal dum.",
    ingredients: ["Basmati rice", "Yogurt marinade", "Caramelized onions", "Cow ghee", "Shahi jeera"],
    pairing: "Pair with Gongura Chutney or Pepper Chicken side.",
    image: PHOTOS.biryaniPlatter,
    badges: ["Classic"],
  },
  {
    id: "gongura-mutton-biryani",
    name: "Gongura Mutton Biryani",
    category: "biryanis",
    price: 390,
    diet: "non-veg",
    spice: "hot",
    serves: "Serves 1–2",
    prepTime: "22 mins",
    description:
      "Tender slow-braised goat folded into tangy Prakasam sorrel-leaf paste and layered with aromatic spiced rice for that unmistakable Andhra kick.",
    ingredients: ["Tender mutton", "Fresh gongura leaves", "Guntur red chili", "Basmati rice", "Garlic-ginger paste"],
    pairing: "Cool down with chilled buttermilk (majjiga) and sliced onions.",
    image: PHOTOS.biryaniPot,
    badges: ["House Special"],
    featured: true,
  },
  {
    id: "natukodi-pulao",
    name: "Natu Kodi Pulao",
    category: "biryanis",
    price: 340,
    diet: "non-veg",
    spice: "hot",
    serves: "Serves 1–2",
    prepTime: "20 mins",
    description:
      "Country chicken simmered with freshly pounded green chilies, fennel, and chitti mutyalu-style fragrant rice finished with toasted cashews and ghee.",
    ingredients: ["Country chicken", "Green chili paste", "Whole garam masala", "Cashews", "Curry leaves"],
    pairing: "Wonderful alongside boiled egg roast and onion-lime salad.",
    image: PHOTOS.biryaniPlatter,
    badges: ["Weekend Favorite"],
  },
  {
    id: "paneer-ghee-roast-biryani",
    name: "Paneer Ghee Roast Biryani",
    category: "biryanis",
    price: 250,
    diet: "veg",
    spice: "medium",
    serves: "Serves 1–2",
    prepTime: "16 mins",
    description:
      "Soft cottage cheese cubes tossed in a rich roasted chili-ghee masala tucked inside fluffy spiced basmati rice with mint and crisp birista.",
    ingredients: ["Fresh paneer", "Desi ghee", "Roasted red chilies", "Basmati rice", "Mint leaves"],
    pairing: "Pairs smoothly with mirchi ka salan and burani raita.",
    image: PHOTOS.biryaniPlatter,
    badges: ["Veg Bestseller"],
  },
  {
    id: "veg-subz-dum-biryani",
    name: "Royal Veg Dum Biryani",
    category: "biryanis",
    price: 220,
    diet: "veg",
    spice: "mild",
    serves: "Serves 1–2",
    prepTime: "15 mins",
    description:
      "Seasonal carrots, beans, baby potatoes, and green peas slow-steamed with rose water, saffron strands, and whole aromatic spices.",
    ingredients: ["Garden vegetables", "Saffron", "Rose water", "Basmati rice", "Cashew nuts"],
    pairing: "Enjoy with thick curd raita and crispy appadam.",
    image: PHOTOS.biryaniPot,
  },

  // === ANDHRA MEALS & THALIS ===
  {
    id: "andhra-veg-bhojanam",
    name: "Full Andhra Veg Meals (Banana Leaf)",
    category: "thalis",
    price: 190,
    diet: "veg",
    spice: "medium",
    serves: "Unlimited rice",
    prepTime: "10 mins",
    description:
      "The timeless Coastal Andhra spread: steaming sona masoori rice with hot ghee, mudda pappu, avakaya mango pickle, gongura pachadi, sambar, rasam, seasonal vepudu, curd, and sweet payasam.",
    ingredients: ["Sona masoori rice", "Pure ghee", "Toor dal", "Avakaya pickle", "Gongura pachadi", "Appadam"],
    pairing: "Finish with a cup of hot rasam rice and chilled curd.",
    image: PHOTOS.thaliMeals,
    badges: ["Signature", "Lunch Icon"],
    featured: true,
    availableTime: "12:00 PM – 4:00 PM",
  },
  {
    id: "sneha-special-non-veg-meals",
    name: "Sneha Non-Veg Family Thali",
    category: "thalis",
    price: 330,
    diet: "non-veg",
    spice: "hot",
    serves: "Serves 1 hearty",
    prepTime: "14 mins",
    description:
      "Everything in our beloved Andhra Veg Bhojanam elevated with Kodi Kura (homestyle chicken curry), fiery Chicken Fry, Nellore Fish Pulusu tasting bowl, and a spiced boiled egg.",
    ingredients: ["Full veg thali", "Kodi kura", "Kodi vepudu", "Fish pulusu", "Boiled egg", "Sweet"],
    pairing: "Add a crisp glass of Masala Majjiga for the complete experience.",
    image: PHOTOS.indianSpread,
    badges: ["Bestseller"],
    availableTime: "12:00 PM – 4:00 PM",
  },
  {
    id: "coastal-special-carrier-meal",
    name: "Andhra Carrier Meals (Family Pack)",
    category: "thalis",
    price: 680,
    diet: "veg",
    spice: "medium",
    serves: "Serves 3–4",
    prepTime: "20 mins",
    description:
      "Packed generously for home dining: fragrant steamed rice, pappu, sambar, rasam, two seasonal curries, house fry, pickles, podis, curd, and sweet.",
    ingredients: ["Steamed rice", "Two curries", "House fry", "Kandi podi & ghee", "Avakaya & gongura", "Sweet"],
    pairing: "Ideal for Sunday family lunches and small gatherings.",
    image: PHOTOS.thaliMeals,
    badges: ["Family Pack"],
  },
  {
    id: "mini-executive-thali",
    name: "Quick Coastal Mini Thali",
    category: "thalis",
    price: 150,
    diet: "veg",
    spice: "mild",
    serves: "Serves 1",
    prepTime: "8 mins",
    description:
      "A lighter weekday plate featuring pulihora or steamed rice, mudda pappu, seasonal curry, sambar, crispy papad, and cooling curd.",
    ingredients: ["Steamed rice", "Dal pappu", "Sambar", "Poriyal", "Papad", "Curd"],
    pairing: "Great alongside a glass of sweet rose milk or buttermilk.",
    image: PHOTOS.snackThali,
  },

  // === STARTERS & VEPUDU ===
  {
    id: "andhra-kodi-vepudu",
    name: "Andhra Kodi Vepudu",
    category: "starters",
    price: 270,
    diet: "non-veg",
    spice: "fiery",
    serves: "Serves 2",
    prepTime: "16 mins",
    description:
      "Classic iron-kadai roasted chicken crisped with crushed garlic, black pepper, fiery Guntur red chilies, shallots, and crackling curry leaves.",
    ingredients: ["Chicken thigh cuts", "Guntur chili", "Crushed garlic", "Black pepper", "Curry leaves"],
    pairing: "Squeeze fresh lime and enjoy before dum biryani or with rasam rice.",
    image: PHOTOS.tandooriFry,
    badges: ["Signature", "Chef's Choice"],
    featured: true,
  },
  {
    id: "karivepaku-chicken-fry",
    name: "Karivepaku Chicken Roast",
    category: "starters",
    price: 280,
    diet: "non-veg",
    spice: "hot",
    serves: "Serves 2",
    prepTime: "18 mins",
    description:
      "Juicy boneless morsels glazed in a deeply aromatic stone-ground curry-leaf, fennel, and green-chili spice coat until lightly charred.",
    ingredients: ["Boneless chicken", "Fresh curry leaf paste", "Fennel seeds", "Green chilies", "Cashews"],
    pairing: "Pairs beautifully with flaky parotta or cold lemon soda.",
    image: PHOTOS.tandooriFry,
    badges: ["Bestseller"],
  },
  {
    id: "guntur-chilli-prawns",
    name: "Royyala Vepudu (Guntur Prawns)",
    category: "starters",
    price: 360,
    diet: "non-veg",
    spice: "fiery",
    serves: "Serves 2",
    prepTime: "15 mins",
    description:
      "Fresh coastal Bay of Bengal tiger prawns tossed briskly in sesame oil, fiery red chili flakes, ginger, garlic, and crisp curry leaves.",
    ingredients: ["Tiger prawns", "Sesame oil", "Guntur chili flakes", "Garlic", "Curry leaves"],
    pairing: "A must-order coastal starter alongside hot steamed rice and pappu.",
    image: PHOTOS.tandooriFry,
    badges: ["Coastal Gem"],
  },
  {
    id: "paneer-65-andhra",
    name: "Andhra Paneer 65",
    category: "starters",
    price: 230,
    diet: "veg",
    spice: "hot",
    serves: "Serves 2",
    prepTime: "14 mins",
    description:
      "Crisp golden cottage cheese cubes tossed in a tangy yogurt-chili tempering spiked with slit green chilies, garlic, and aromatic curry leaves.",
    ingredients: ["Paneer cubes", "Hung curd", "Red chili powder", "Green chilies", "Curry leaves"],
    pairing: "Serve with raw onion rings, mint chutney, and fresh lime.",
    image: PHOTOS.paneerTikka,
    badges: ["Veg Favorite"],
    featured: true,
  },
  {
    id: "mirchi-pakoda-platter",
    name: "Guntur Mirchi & Onion Pakoda",
    category: "starters",
    price: 160,
    diet: "veg",
    spice: "medium",
    serves: "Serves 2–3",
    prepTime: "12 mins",
    description:
      "Hand-battered crispy fritters made from long mild-hot green chilies and spiced onion ribbons stuffed with tangy ajwain-tamarind masala.",
    ingredients: ["Gram flour", "Long green chilies", "Red onions", "Carom seeds", "Tamarind"],
    pairing: "Ideal with hot evening filter coffee and ginger chutney.",
    image: PHOTOS.samosaTray,
    badges: ["Crispy"],
  },
  {
    id: "paneer-tandoori-tikka",
    name: "Charcoal Paneer Tikka",
    category: "starters",
    price: 250,
    diet: "veg",
    spice: "medium",
    serves: "Serves 2",
    prepTime: "18 mins",
    description:
      "Thick-cut paneer, bell peppers, and shallots marinated overnight in saffron-spiced yogurt and blistered inside our clay tandoor.",
    ingredients: ["Malai paneer", "Capsicum", "Yogurt", "Kasuri methi", "Turmeric"],
    pairing: "Served sizzling with crisp mint-coriander chutney.",
    image: PHOTOS.paneerTikka,
  },

  // === CURRIES & GRAVIES ===
  {
    id: "gongura-mutton-curry",
    name: "Gongura Mutton Curry",
    category: "curries",
    price: 380,
    diet: "non-veg",
    spice: "fiery",
    serves: "Serves 2",
    prepTime: "20 mins",
    description:
      "Our proudest Prakasam heirloom recipe: tender goat slow-cooked with pounded red sorrel leaves, whole spices, and rich onion-tomato gravy until velvety and tangy.",
    ingredients: ["Bone-in mutton", "Red gongura leaves", "Red chilies", "Shallots", "Coriander seeds"],
    pairing: "Unbeatable with steaming ghee rice, butter naan, or flaky parotta.",
    image: PHOTOS.curryBowl,
    badges: ["Signature", "Heirloom Recipe"],
    featured: true,
  },
  {
    id: "nellore-chepala-pulusu",
    name: "Nellore Chepala Pulusu",
    category: "curries",
    price: 340,
    diet: "non-veg",
    spice: "hot",
    serves: "Serves 2",
    prepTime: "18 mins",
    description:
      "Firm river fish steaks steeped in aged tamarind broth with raw mango slices, roasted fenugreek, garlic, and fragrant curry leaves—bold, tangy, and soulful.",
    ingredients: ["Fresh fish steaks", "Raw mango", "Tamarind extract", "Fenugreek", "Sesame oil"],
    pairing: "Traditionally served over fluffy white rice or ragi sangati.",
    image: PHOTOS.curryBowl,
    badges: ["Coastal Icon"],
    featured: true,
  },
  {
    id: "andhra-kodi-kura",
    name: "Homestyle Andhra Kodi Kura",
    category: "curries",
    price: 270,
    diet: "non-veg",
    spice: "hot",
    serves: "Serves 2",
    prepTime: "16 mins",
    description:
      "Everyday Sunday-lunch comfort: succulent chicken simmered in a roasted poppy-seed, coconut, clove, and fresh coriander gravy.",
    ingredients: ["Chicken", "Poppy seeds", "Dry coconut", "Guntur chili", "Fresh coriander"],
    pairing: "Spoon generously over parotta, dosa, or steaming white rice.",
    image: PHOTOS.curryNaan,
    badges: ["Bestseller"],
  },
  {
    id: "kadai-paneer-masala",
    name: "Kadai Paneer Masala",
    category: "curries",
    price: 240,
    diet: "veg",
    spice: "medium",
    serves: "Serves 2",
    prepTime: "15 mins",
    description:
      "Cottage cheese cubes and crunchy peppers tossed in freshly ground coriander-peppercorn masala and rich slow-simmered tomato gravy.",
    ingredients: ["Fresh paneer", "Bell peppers", "Coarse coriander", "Tomatoes", "Cream"],
    pairing: "Perfect alongside garlic butter naan or jeera rice.",
    image: PHOTOS.curryNaan,
  },
  {
    id: "gutti-vankaya-kura",
    name: "Gutti Vankaya Kura (Stuffed Brinjal)",
    category: "curries",
    price: 210,
    diet: "veg",
    spice: "medium",
    serves: "Serves 2",
    prepTime: "16 mins",
    description:
      "Tender purple eggplants slit and stuffed with a deeply nutty roasted peanut, sesame, tamarind, and red chili paste simmered gently until luscious.",
    ingredients: ["Baby brinjals", "Roasted peanuts", "White sesame", "Tamarind", "Jaggery hint"],
    pairing: "Classic partner for hot plain rice, ghee, or vegetable pulao.",
    image: PHOTOS.curryBowl,
    badges: ["Andhra Classic"],
  },

  // === TIFFINS & SNACKS ===
  {
    id: "guntur-karam-dosa",
    name: "Guntur Karam Dosa",
    category: "tiffins",
    price: 120,
    diet: "veg",
    spice: "hot",
    serves: "Serves 1",
    prepTime: "10 mins",
    description:
      "Lacy golden crepe smeared generously with fiery red garlic-chili karam paste, roasted gram powder, and bubbling cow ghee.",
    ingredients: ["Fermented rice batter", "Garlic-chili karam", "Pappula podi", "Cow ghee"],
    pairing: "Served with roasted peanut chutney and hot sambar.",
    image: PHOTOS.mysoreDosa,
    badges: ["Signature"],
    featured: true,
    availableTime: "4:30 PM – 10:30 PM",
  },
  {
    id: "classic-masala-dosa",
    name: "Ghee Roast Masala Dosa",
    category: "tiffins",
    price: 105,
    diet: "veg",
    spice: "mild",
    serves: "Serves 1",
    prepTime: "10 mins",
    description:
      "Crisp bronze tawa dosa rolled around comforting turmeric potato-onion masala finished with golden ghee.",
    ingredients: ["Rice-urad batter", "Potato masala", "Mustard seeds", "Cow ghee", "Curry leaves"],
    pairing: "Accompanied by coconut, tomato-ginger, and peanut chutneys.",
    image: PHOTOS.masalaDosa,
    badges: ["Family Favorite"],
  },
  {
    id: "nellore-karam-idli",
    name: "Nellore Ghee Karam Idli (3 pcs)",
    category: "tiffins",
    price: 95,
    diet: "veg",
    spice: "medium",
    serves: "Serves 1",
    prepTime: "8 mins",
    description:
      "Cloud-soft steamed idlis bathed in melted cow ghee and aromatic toasted red chili-garlic podi straight from the mortar.",
    ingredients: ["Steamed rice idlis", "Nellore spice podi", "Pure ghee", "Toasted lentils"],
    pairing: "Unbeatable dipped in thick ginger-tomato chutney and hot sambar.",
    image: PHOTOS.idliPlate,
    badges: ["Bestseller"],
  },
  {
    id: "onion-samosa-plate",
    name: "Crispy Andhra Onion Samosa (4 pcs)",
    category: "tiffins",
    price: 75,
    diet: "veg",
    spice: "mild",
    serves: "Serves 1–2",
    prepTime: "7 mins",
    description:
      "Paper-thin golden pastry triangles stuffed with spiced flattened rice, sweet onions, green chilies, and fresh cilantro.",
    ingredients: ["Crisp pastry", "Sweet onions", "Poha", "Cumin", "Coriander"],
    pairing: "Best enjoyed crisp with warm masala chai or filter coffee.",
    image: PHOTOS.samosaTray,
  },

  // === BREADS & RICE ===
  {
    id: "garlic-butter-naan",
    name: "Tandoori Garlic Butter Naan",
    category: "breads",
    price: 65,
    diet: "veg",
    spice: "mild",
    serves: "1 pc",
    prepTime: "8 mins",
    description:
      "Pillow-soft hand-stretched flatbread blistered inside our clay tandoor and brushed generously with roasted garlic butter and fresh coriander.",
    ingredients: ["Refined flour", "Roasted garlic", "Cultured butter", "Cilantro"],
    pairing: "Perfect for scooping up Gongura Mutton or Kadai Paneer.",
    image: PHOTOS.curryNaan,
  },
  {
    id: "flaky-malabar-parotta",
    name: "Layered Flaky Parotta (2 pcs)",
    category: "breads",
    price: 80,
    diet: "veg",
    spice: "mild",
    serves: "Serves 1",
    prepTime: "10 mins",
    description:
      "Golden spiral-layered griddled flatbread crisped outside and tender within, hand-clapped straight off the tawa.",
    ingredients: ["Flour dough", "Ghee", "Oil", "Sea salt"],
    pairing: "A Singarayakonda dinner favorite with Andhra Kodi Kura.",
    image: PHOTOS.indianSpread,
    badges: ["Bestseller"],
  },
  {
    id: "jeera-ghee-rice",
    name: "Cumin & Ghee Jeera Rice",
    category: "breads",
    price: 165,
    diet: "veg",
    spice: "mild",
    serves: "Serves 1–2",
    prepTime: "12 mins",
    description:
      "Fluffy long-grain basmati gently tossed with crackling roasted cumin seeds, golden cashews, bay leaf, and pure cow ghee.",
    ingredients: ["Basmati rice", "Whole cumin", "Cow ghee", "Cashews", "Bay leaf"],
    pairing: "Ideal canvas for spicy pulusu or paneer gravies.",
    image: PHOTOS.biryaniPlatter,
  },

  // === DESSERTS & BEVERAGES ===
  {
    id: "double-ka-meetha-jamun",
    name: "Warm Gulab Jamun (2 pcs)",
    category: "desserts",
    price: 90,
    diet: "veg",
    spice: "mild",
    serves: "Serves 1",
    prepTime: "5 mins",
    description:
      "Melt-in-the-mouth milk-khoya dumplings fried golden and steeped in warm cardamom-rose sugar syrup topped with slivered pistachios.",
    ingredients: ["Khoya", "Cardamom pods", "Rose syrup", "Pistachios", "Ghee"],
    pairing: "A gentle, comforting finish after a fiery Andhra meal.",
    image: PHOTOS.gulabJamun,
    badges: ["Sweet Favorite"],
    featured: true,
  },
  {
    id: "double-ka-meetha",
    name: "Royal Saffron Double Ka Meetha",
    category: "desserts",
    price: 115,
    diet: "veg",
    spice: "mild",
    serves: "Serves 1",
    prepTime: "6 mins",
    description:
      "Crisp ghee-toasted bread slow-reduced in rich saffron rabri milk with cardamom, toasted almonds, raisins, and golden melon seeds.",
    ingredients: ["Toasted bread", "Reduced milk", "Saffron", "Almonds & cashews", "Cardamom"],
    pairing: "Celebrate family dinners with this classic Andhra-Hyderabadi dessert.",
    image: PHOTOS.gulabJamun,
    badges: ["House Special"],
  },
  {
    id: "masala-majjiga",
    name: "Chilled Andhra Masala Majjiga",
    category: "desserts",
    price: 55,
    diet: "veg",
    spice: "mild",
    serves: "300 ml",
    prepTime: "4 mins",
    description:
      "Refreshing clay-pot-cool buttermilk churned with green chili, grated ginger, roasted cumin, fresh coriander, and a crackle of curry leaves.",
    ingredients: ["Fresh curd", "Ginger", "Green chili", "Roasted cumin", "Mint & coriander"],
    pairing: "The essential palate cooler alongside Guntur spice.",
    image: PHOTOS.snackThali,
  },
];

export const SPICE_META: Record<
  SpiceLevel,
  { label: string; level: number; colorClass: string }
> = {
  mild: { label: "Mild", level: 1, colorClass: "text-[#5d7a58]" },
  medium: { label: "Medium", level: 2, colorClass: "text-[#c98a22]" },
  hot: { label: "Hot", level: 3, colorClass: "text-[#c84d23]" },
  fiery: { label: "Fiery Andhra", level: 4, colorClass: "text-[#922a17]" },
};

export function getCategoryBySlug(slug: string): MenuCategory | undefined {
  return MENU_CATEGORIES.find((cat) => cat.slug === slug);
}

export function getCategoryCount(slug: string): number {
  return MENU_ITEMS.filter((item) => item.category === slug).length;
}

export function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}
