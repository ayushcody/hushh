export interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    currency: string;
    category: string;
    brand: string;
    image: string;
    rating: number;
    reviewCount: number;
    specs: Record<string, string>;
    tags: string[];
    inStock: boolean;
}

export const productCatalog: Product[] = [
    // ═══════════════════════════════════════════════════════════════
    // PHONES
    // ═══════════════════════════════════════════════════════════════
    {
        id: "iphone-15-pro-max",
        name: "Apple iPhone 15 Pro Max",
        description: "The most powerful iPhone ever. Titanium design, A17 Pro chip, 48MP camera system with 5x optical zoom, and all-day battery life.",
        price: 159900,
        currency: "INR",
        category: "Phones",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800",
        rating: 4.8,
        reviewCount: 2847,
        specs: {
            "Display": "6.7\" Super Retina XDR OLED",
            "Chip": "A17 Pro",
            "Camera": "48MP Main + 12MP Ultra Wide + 12MP 5x Telephoto",
            "Battery": "4422 mAh",
            "Storage": "256GB"
        },
        tags: ["flagship", "5g", "titanium", "pro"],
        inStock: true
    },
    {
        id: "iphone-15-pro",
        name: "Apple iPhone 15 Pro",
        description: "Pro-level performance in a compact titanium design. A17 Pro chip, 48MP camera, and Action button.",
        price: 134900,
        currency: "INR",
        category: "Phones",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1696446702183-cbd13d78e1e7?w=800",
        rating: 4.7,
        reviewCount: 1923,
        specs: {
            "Display": "6.1\" Super Retina XDR OLED",
            "Chip": "A17 Pro",
            "Camera": "48MP Main + 12MP Ultra Wide + 12MP 3x Telephoto",
            "Battery": "3274 mAh",
            "Storage": "128GB"
        },
        tags: ["flagship", "5g", "titanium", "pro"],
        inStock: true
    },
    {
        id: "iphone-15",
        name: "Apple iPhone 15",
        description: "Dynamic Island, 48MP camera, USB-C, and the powerful A16 Bionic chip in beautiful colors.",
        price: 79900,
        currency: "INR",
        category: "Phones",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800",
        rating: 4.6,
        reviewCount: 3456,
        specs: {
            "Display": "6.1\" Super Retina XDR OLED",
            "Chip": "A16 Bionic",
            "Camera": "48MP Main + 12MP Ultra Wide",
            "Battery": "3349 mAh",
            "Storage": "128GB"
        },
        tags: ["popular", "5g", "usb-c"],
        inStock: true
    },
    {
        id: "iphone-14",
        name: "Apple iPhone 14",
        description: "Incredible camera upgrades, Crash Detection, and all-day battery life with A15 Bionic.",
        price: 59900,
        currency: "INR",
        category: "Phones",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1678685888221-cda773a3dcdb?w=800",
        rating: 4.5,
        reviewCount: 5672,
        specs: {
            "Display": "6.1\" Super Retina XDR OLED",
            "Chip": "A15 Bionic",
            "Camera": "12MP Main + 12MP Ultra Wide",
            "Battery": "3279 mAh",
            "Storage": "128GB"
        },
        tags: ["value", "5g"],
        inStock: true
    },
    {
        id: "iphone-13",
        name: "Apple iPhone 13",
        description: "Powerful A15 chip, advanced dual-camera system, and superfast 5G at an incredible value.",
        price: 52000,
        currency: "INR",
        category: "Phones",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1632633173522-47456de71b76?w=800",
        rating: 4.5,
        reviewCount: 8934,
        specs: {
            "Display": "6.1\" Super Retina XDR OLED",
            "Chip": "A15 Bionic",
            "Camera": "12MP Dual Camera",
            "Battery": "3227 mAh",
            "Storage": "128GB"
        },
        tags: ["bestseller", "5g", "value"],
        inStock: true
    },
    {
        id: "samsung-s24-ultra",
        name: "Samsung Galaxy S24 Ultra",
        description: "Ultimate Galaxy experience with S Pen, 200MP camera, titanium frame, and Galaxy AI built-in.",
        price: 129999,
        currency: "INR",
        category: "Phones",
        brand: "Samsung",
        image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800",
        rating: 4.7,
        reviewCount: 2134,
        specs: {
            "Display": "6.8\" Dynamic AMOLED 2X",
            "Chip": "Snapdragon 8 Gen 3",
            "Camera": "200MP + 12MP + 10MP + 50MP",
            "Battery": "5000 mAh",
            "Storage": "256GB"
        },
        tags: ["flagship", "5g", "s-pen", "ai"],
        inStock: true
    },
    {
        id: "samsung-s24-plus",
        name: "Samsung Galaxy S24+",
        description: "Big screen brilliance with Galaxy AI, ProVisual Engine, and all-day battery.",
        price: 99999,
        currency: "INR",
        category: "Phones",
        brand: "Samsung",
        image: "https://images.unsplash.com/photo-1610945264803-c22b62d2a7b3?w=800",
        rating: 4.6,
        reviewCount: 1567,
        specs: {
            "Display": "6.7\" Dynamic AMOLED 2X",
            "Chip": "Exynos 2400",
            "Camera": "50MP + 12MP + 10MP",
            "Battery": "4900 mAh",
            "Storage": "256GB"
        },
        tags: ["flagship", "5g", "ai"],
        inStock: true
    },
    {
        id: "pixel-8-pro",
        name: "Google Pixel 8 Pro",
        description: "The best of Google with Tensor G3, Magic Eraser, and 7 years of updates.",
        price: 106999,
        currency: "INR",
        category: "Phones",
        brand: "Google",
        image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800",
        rating: 4.6,
        reviewCount: 1823,
        specs: {
            "Display": "6.7\" LTPO OLED",
            "Chip": "Google Tensor G3",
            "Camera": "50MP + 48MP + 48MP",
            "Battery": "5050 mAh",
            "Storage": "128GB"
        },
        tags: ["ai", "camera", "android"],
        inStock: true
    },
    {
        id: "oneplus-12",
        name: "OnePlus 12",
        description: "Flagship killer with Snapdragon 8 Gen 3, Hasselblad camera, and 100W charging.",
        price: 64999,
        currency: "INR",
        category: "Phones",
        brand: "OnePlus",
        image: "https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=800",
        rating: 4.5,
        reviewCount: 2456,
        specs: {
            "Display": "6.82\" LTPO AMOLED",
            "Chip": "Snapdragon 8 Gen 3",
            "Camera": "50MP + 48MP + 64MP",
            "Battery": "5400 mAh",
            "Storage": "256GB"
        },
        tags: ["value", "fast-charging", "hasselblad"],
        inStock: true
    },

    // ═══════════════════════════════════════════════════════════════
    // LAPTOPS
    // ═══════════════════════════════════════════════════════════════
    {
        id: "macbook-air-m3",
        name: "Apple MacBook Air M3",
        description: "Supercharged by M3. Strikingly thin design, up to 18 hours battery, and fanless silent operation.",
        price: 114900,
        currency: "INR",
        category: "Laptops",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800",
        rating: 4.8,
        reviewCount: 3421,
        specs: {
            "Display": "13.6\" Liquid Retina",
            "Chip": "Apple M3",
            "Memory": "8GB Unified",
            "Storage": "256GB SSD",
            "Battery": "Up to 18 hours"
        },
        tags: ["ultrabook", "silent", "m3"],
        inStock: true
    },
    {
        id: "macbook-pro-14-m3",
        name: "Apple MacBook Pro 14\" M3",
        description: "Pro performance with M3 chip, Liquid Retina XDR display, and all-day battery life.",
        price: 169900,
        currency: "INR",
        category: "Laptops",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800",
        rating: 4.9,
        reviewCount: 2156,
        specs: {
            "Display": "14.2\" Liquid Retina XDR",
            "Chip": "Apple M3",
            "Memory": "8GB Unified",
            "Storage": "512GB SSD",
            "Battery": "Up to 17 hours"
        },
        tags: ["pro", "creator", "xdr"],
        inStock: true
    },
    {
        id: "macbook-pro-16-m3-max",
        name: "Apple MacBook Pro 16\" M3 Max",
        description: "The ultimate pro laptop. M3 Max chip for demanding workflows in video, 3D, and code.",
        price: 349900,
        currency: "INR",
        category: "Laptops",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800",
        rating: 4.9,
        reviewCount: 987,
        specs: {
            "Display": "16.2\" Liquid Retina XDR",
            "Chip": "Apple M3 Max",
            "Memory": "36GB Unified",
            "Storage": "1TB SSD",
            "Battery": "Up to 22 hours"
        },
        tags: ["workstation", "creator", "max"],
        inStock: true
    },
    {
        id: "dell-xps-15",
        name: "Dell XPS 15",
        description: "InfinityEdge display, Intel Core i7, NVIDIA graphics, and premium build quality.",
        price: 159990,
        currency: "INR",
        category: "Laptops",
        brand: "Dell",
        image: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=800",
        rating: 4.6,
        reviewCount: 1876,
        specs: {
            "Display": "15.6\" OLED 3.5K",
            "Processor": "Intel Core i7-13700H",
            "Memory": "16GB DDR5",
            "Storage": "512GB SSD",
            "Graphics": "NVIDIA RTX 4050"
        },
        tags: ["creator", "oled", "nvidia"],
        inStock: true
    },
    {
        id: "thinkpad-x1-carbon",
        name: "Lenovo ThinkPad X1 Carbon",
        description: "Legendary business laptop with military-grade durability, Intel vPro, and epic keyboard.",
        price: 145990,
        currency: "INR",
        category: "Laptops",
        brand: "Lenovo",
        image: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800",
        rating: 4.7,
        reviewCount: 2341,
        specs: {
            "Display": "14\" 2.8K OLED",
            "Processor": "Intel Core i7-1365U vPro",
            "Memory": "16GB LPDDR5",
            "Storage": "512GB SSD",
            "Weight": "1.12 kg"
        },
        tags: ["business", "ultralight", "vpro"],
        inStock: true
    },
    {
        id: "hp-spectre-x360",
        name: "HP Spectre x360 14",
        description: "Stunning 2-in-1 convertible with OLED display, Intel Evo, and gem-cut design.",
        price: 139990,
        currency: "INR",
        category: "Laptops",
        brand: "HP",
        image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800",
        rating: 4.5,
        reviewCount: 1234,
        specs: {
            "Display": "13.5\" 3K2K OLED Touch",
            "Processor": "Intel Core i7-1360P",
            "Memory": "16GB LPDDR5",
            "Storage": "1TB SSD",
            "Battery": "Up to 16 hours"
        },
        tags: ["2-in-1", "oled", "evo"],
        inStock: true
    },

    // ═══════════════════════════════════════════════════════════════
    // AUDIO
    // ═══════════════════════════════════════════════════════════════
    {
        id: "airpods-pro-2",
        name: "Apple AirPods Pro (2nd Gen)",
        description: "Rebuilt from the sound up. Active Noise Cancellation, Adaptive Audio, and USB-C charging.",
        price: 24900,
        currency: "INR",
        category: "Audio",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=800",
        rating: 4.8,
        reviewCount: 7823,
        specs: {
            "Chip": "H2",
            "ANC": "2x more effective",
            "Battery": "6 hours (30 with case)",
            "Charging": "USB-C & MagSafe",
            "Features": "Adaptive Audio, Conversation Awareness"
        },
        tags: ["bestseller", "anc", "wireless"],
        inStock: true
    },
    {
        id: "airpods-max",
        name: "Apple AirPods Max",
        description: "High-fidelity audio with custom drivers, Active Noise Cancellation, and premium materials.",
        price: 59900,
        currency: "INR",
        category: "Audio",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1625245488600-f03fef636a3c?w=800",
        rating: 4.6,
        reviewCount: 2345,
        specs: {
            "Chip": "H1",
            "ANC": "Active Noise Cancellation",
            "Battery": "20 hours",
            "Material": "Stainless Steel & Aluminum",
            "Features": "Spatial Audio, Digital Crown"
        },
        tags: ["premium", "over-ear", "hifi"],
        inStock: true
    },
    {
        id: "sony-wh1000xm5",
        name: "Sony WH-1000XM5",
        description: "Industry-leading noise cancellation, exceptional sound, and 30-hour battery life.",
        price: 29990,
        currency: "INR",
        category: "Audio",
        brand: "Sony",
        image: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=800",
        rating: 4.8,
        reviewCount: 5678,
        specs: {
            "Drivers": "30mm",
            "ANC": "8 microphones + 2 processors",
            "Battery": "30 hours",
            "Charging": "USB-C, 3 min = 3 hours",
            "Features": "Multipoint, Speak-to-Chat"
        },
        tags: ["bestseller", "anc", "premium"],
        inStock: true
    },
    {
        id: "bose-qc-ultra",
        name: "Bose QuietComfort Ultra",
        description: "World-class noise cancellation meets Bose Immersive Audio for spatial sound.",
        price: 34900,
        currency: "INR",
        category: "Audio",
        brand: "Bose",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800",
        rating: 4.7,
        reviewCount: 3421,
        specs: {
            "ANC": "CustomTune technology",
            "Battery": "24 hours",
            "Charging": "USB-C",
            "Features": "Immersive Audio, Aware Mode",
            "Comfort": "Protein leather cushions"
        },
        tags: ["premium", "spatial", "comfort"],
        inStock: true
    },
    {
        id: "samsung-buds3-pro",
        name: "Samsung Galaxy Buds3 Pro",
        description: "Blade lights, Hi-Fi 24bit audio, and intelligent ANC with Galaxy AI.",
        price: 19999,
        currency: "INR",
        category: "Audio",
        brand: "Samsung",
        image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800",
        rating: 4.5,
        reviewCount: 1876,
        specs: {
            "Drivers": "10.5mm + 6.1mm",
            "ANC": "Intelligent ANC",
            "Battery": "7 hours (30 with case)",
            "Charging": "USB-C & Wireless",
            "Features": "360 Audio, Interpreter"
        },
        tags: ["galaxy", "ai", "anc"],
        inStock: true
    },

    // ═══════════════════════════════════════════════════════════════
    // WEARABLES
    // ═══════════════════════════════════════════════════════════════
    {
        id: "apple-watch-ultra-2",
        name: "Apple Watch Ultra 2",
        description: "The most rugged Apple Watch. Titanium case, 36-hour battery, precision GPS, and 100m water resistance.",
        price: 89900,
        currency: "INR",
        category: "Wearables",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=800",
        rating: 4.9,
        reviewCount: 1567,
        specs: {
            "Case": "49mm Titanium",
            "Display": "Always-On Retina LTPO OLED",
            "Battery": "Up to 36 hours",
            "Water": "100m depth rating",
            "Features": "Precision dual-frequency GPS"
        },
        tags: ["adventure", "titanium", "gps"],
        inStock: true
    },
    {
        id: "apple-watch-series-9",
        name: "Apple Watch Series 9",
        description: "Smarter. Brighter. Mightier. S9 chip, Double Tap gesture, and carbon neutral options.",
        price: 44900,
        currency: "INR",
        category: "Wearables",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800",
        rating: 4.7,
        reviewCount: 4532,
        specs: {
            "Case": "45mm Aluminum",
            "Display": "Always-On Retina LTPO OLED",
            "Chip": "S9 SiP",
            "Battery": "Up to 18 hours",
            "Features": "Double Tap, On-device Siri"
        },
        tags: ["popular", "health", "fitness"],
        inStock: true
    },
    {
        id: "samsung-galaxy-watch6-classic",
        name: "Samsung Galaxy Watch6 Classic",
        description: "Iconic rotating bezel, advanced health monitoring, and Wear OS by Google.",
        price: 33999,
        currency: "INR",
        category: "Wearables",
        brand: "Samsung",
        image: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800",
        rating: 4.5,
        reviewCount: 2134,
        specs: {
            "Case": "47mm Stainless Steel",
            "Display": "1.5\" Super AMOLED",
            "Battery": "425 mAh",
            "OS": "Wear OS + One UI Watch",
            "Features": "BioActive Sensor, ECG, Blood Pressure"
        },
        tags: ["classic", "health", "android"],
        inStock: true
    },

    // ═══════════════════════════════════════════════════════════════
    // TABLETS
    // ═══════════════════════════════════════════════════════════════
    {
        id: "ipad-pro-13-m4",
        name: "Apple iPad Pro 13\" M4",
        description: "The thinnest Apple product ever. M4 chip, Ultra Retina XDR display, and Apple Pencil Pro support.",
        price: 124900,
        currency: "INR",
        category: "Tablets",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800",
        rating: 4.9,
        reviewCount: 876,
        specs: {
            "Display": "13\" Ultra Retina XDR OLED",
            "Chip": "Apple M4",
            "Memory": "8GB",
            "Storage": "256GB",
            "Features": "Tandem OLED, ProMotion, Face ID"
        },
        tags: ["pro", "m4", "oled"],
        inStock: true
    },
    {
        id: "ipad-air-m2",
        name: "Apple iPad Air M2",
        description: "Serious performance in a portable design. M2 chip, 11\" or 13\" Liquid Retina display.",
        price: 69900,
        currency: "INR",
        category: "Tablets",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1561154464-82e9adf32764?w=800",
        rating: 4.7,
        reviewCount: 2345,
        specs: {
            "Display": "11\" Liquid Retina",
            "Chip": "Apple M2",
            "Memory": "8GB",
            "Storage": "128GB",
            "Features": "Touch ID, USB-C, 5G optional"
        },
        tags: ["portable", "m2", "value"],
        inStock: true
    },
    {
        id: "samsung-tab-s9-ultra",
        name: "Samsung Galaxy Tab S9 Ultra",
        description: "Epic 14.6\" Dynamic AMOLED, Snapdragon 8 Gen 2, S Pen included, and IP68 rating.",
        price: 108999,
        currency: "INR",
        category: "Tablets",
        brand: "Samsung",
        image: "https://images.unsplash.com/photo-1585790050230-5dd28404ccb9?w=800",
        rating: 4.6,
        reviewCount: 1234,
        specs: {
            "Display": "14.6\" Dynamic AMOLED 2X",
            "Chip": "Snapdragon 8 Gen 2",
            "Memory": "12GB",
            "Storage": "256GB",
            "Features": "S Pen, IP68, 120Hz"
        },
        tags: ["large", "s-pen", "productivity"],
        inStock: true
    },

    // ═══════════════════════════════════════════════════════════════
    // ACCESSORIES
    // ═══════════════════════════════════════════════════════════════
    {
        id: "magsafe-charger",
        name: "Apple MagSafe Charger",
        description: "Perfectly aligned wireless charging for iPhone. Snaps right into place magnetically.",
        price: 4500,
        currency: "INR",
        category: "Accessories",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1628815113969-0487917f72b5?w=800",
        rating: 4.4,
        reviewCount: 3421,
        specs: {
            "Power": "15W",
            "Compatibility": "iPhone 12 and later",
            "Cable": "1m USB-C",
            "Features": "Magnetic alignment"
        },
        tags: ["charging", "wireless", "magsafe"],
        inStock: true
    },
    {
        id: "magic-keyboard",
        name: "Apple Magic Keyboard",
        description: "Wireless keyboard with Touch ID and numeric keypad. Rechargeable via USB-C.",
        price: 14900,
        currency: "INR",
        category: "Accessories",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800",
        rating: 4.6,
        reviewCount: 2156,
        specs: {
            "Layout": "Full-size with numeric keypad",
            "Connection": "Bluetooth & USB-C",
            "Battery": "1 month per charge",
            "Features": "Touch ID, low profile keys"
        },
        tags: ["keyboard", "touch-id", "wireless"],
        inStock: true
    },
    {
        id: "magic-mouse",
        name: "Apple Magic Mouse",
        description: "Multi-Touch surface for gestures. Rechargeable and wireless with 1-month battery.",
        price: 8500,
        currency: "INR",
        category: "Accessories",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=800",
        rating: 4.3,
        reviewCount: 1876,
        specs: {
            "Surface": "Multi-Touch",
            "Connection": "Bluetooth",
            "Battery": "1 month per charge",
            "Charging": "Lightning (underneath)"
        },
        tags: ["mouse", "gesture", "wireless"],
        inStock: true
    },
    {
        id: "apple-pencil-pro",
        name: "Apple Pencil Pro",
        description: "Squeeze, barrel roll, and haptic feedback. Find My support and magnetic charging.",
        price: 13900,
        currency: "INR",
        category: "Accessories",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1585790050230-5dd28404ccb9?w=800",
        rating: 4.8,
        reviewCount: 987,
        specs: {
            "Features": "Squeeze, Barrel Roll, Haptic Feedback",
            "Precision": "Pixel-perfect",
            "Charging": "Magnetic on iPad Pro/Air",
            "Compatibility": "iPad Pro M4, iPad Air M2"
        },
        tags: ["stylus", "creative", "pro"],
        inStock: true
    },
    {
        id: "anker-powerbank-20k",
        name: "Anker 737 Power Bank 20000mAh",
        description: "140W max output, powers laptops and phones. Smart digital display and compact design.",
        price: 8999,
        currency: "INR",
        category: "Accessories",
        brand: "Anker",
        image: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=800",
        rating: 4.7,
        reviewCount: 4532,
        specs: {
            "Capacity": "20000 mAh",
            "Output": "140W max",
            "Ports": "2x USB-C, 1x USB-A",
            "Display": "Smart digital",
            "Features": "Laptop charging, Fast charge"
        },
        tags: ["power", "portable", "usb-c"],
        inStock: true
    },
    {
        id: "samsung-45w-charger",
        name: "Samsung 45W Super Fast Charger",
        description: "Super Fast Charging 2.0 for Galaxy devices. Compact travel-friendly design.",
        price: 2999,
        currency: "INR",
        category: "Accessories",
        brand: "Samsung",
        image: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800",
        rating: 4.5,
        reviewCount: 3421,
        specs: {
            "Power": "45W",
            "Port": "USB-C",
            "Features": "Super Fast Charging 2.0",
            "Compatible": "Galaxy S24, S23, Note series"
        },
        tags: ["charger", "fast", "travel"],
        inStock: true
    },

    // ═══════════════════════════════════════════════════════════════
    // MORE MACBOOKS
    // ═══════════════════════════════════════════════════════════════
    {
        id: "macbook-air-15-m3",
        name: "Apple MacBook Air 15\" M3",
        description: "The 15-inch MacBook Air with M3 chip. Bigger display, same incredibly thin design.",
        price: 134900,
        currency: "INR",
        category: "Laptops",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800",
        rating: 4.8,
        reviewCount: 2187,
        specs: {
            "Display": "15.3\" Liquid Retina",
            "Chip": "Apple M3",
            "Memory": "8GB Unified",
            "Storage": "256GB SSD",
            "Battery": "Up to 18 hours"
        },
        tags: ["ultrabook", "big-screen", "m3"],
        inStock: true
    },
    {
        id: "macbook-pro-14-m3-pro",
        name: "Apple MacBook Pro 14\" M3 Pro",
        description: "Pro chip meets pro display. M3 Pro for advanced performance in video, 3D, and code.",
        price: 199900,
        currency: "INR",
        category: "Laptops",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800",
        rating: 4.9,
        reviewCount: 1432,
        specs: {
            "Display": "14.2\" Liquid Retina XDR",
            "Chip": "Apple M3 Pro",
            "Memory": "18GB Unified",
            "Storage": "512GB SSD",
            "Battery": "Up to 17 hours"
        },
        tags: ["pro", "creator", "m3-pro"],
        inStock: true
    },
    {
        id: "macbook-pro-16-m3-pro",
        name: "Apple MacBook Pro 16\" M3 Pro",
        description: "The 16-inch pro powerhouse with M3 Pro. Liquid Retina XDR display and all-day battery.",
        price: 249900,
        currency: "INR",
        category: "Laptops",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800",
        rating: 4.9,
        reviewCount: 1089,
        specs: {
            "Display": "16.2\" Liquid Retina XDR",
            "Chip": "Apple M3 Pro",
            "Memory": "18GB Unified",
            "Storage": "512GB SSD",
            "Battery": "Up to 22 hours"
        },
        tags: ["pro", "big-screen", "m3-pro"],
        inStock: true
    },
    {
        id: "macbook-air-m2",
        name: "Apple MacBook Air M2",
        description: "Redesigned with M2 chip. Remarkably thin, fanless design with MagSafe charging.",
        price: 99900,
        currency: "INR",
        category: "Laptops",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800",
        rating: 4.7,
        reviewCount: 5678,
        specs: {
            "Display": "13.6\" Liquid Retina",
            "Chip": "Apple M2",
            "Memory": "8GB Unified",
            "Storage": "256GB SSD",
            "Battery": "Up to 18 hours"
        },
        tags: ["ultrabook", "silent", "m2", "value"],
        inStock: true
    },

    // ═══════════════════════════════════════════════════════════════
    // MONITORS
    // ═══════════════════════════════════════════════════════════════
    {
        id: "apple-studio-display",
        name: "Apple Studio Display",
        description: "27-inch 5K Retina display with 12MP Ultra Wide camera and six-speaker sound system.",
        price: 159900,
        currency: "INR",
        category: "Monitors",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800",
        rating: 4.6,
        reviewCount: 1234,
        specs: {
            "Display": "27\" 5K Retina",
            "Resolution": "5120 x 2880",
            "Brightness": "600 nits",
            "Camera": "12MP Ultra Wide",
            "Audio": "Six speakers with Spatial Audio"
        },
        tags: ["5k", "retina", "pro"],
        inStock: true
    },
    {
        id: "apple-pro-display-xdr",
        name: "Apple Pro Display XDR",
        description: "32-inch 6K Retina display with Extreme Dynamic Range for pro creative workflows.",
        price: 499900,
        currency: "INR",
        category: "Monitors",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800",
        rating: 4.9,
        reviewCount: 456,
        specs: {
            "Display": "32\" 6K Retina",
            "Resolution": "6016 x 3384",
            "Brightness": "1600 nits peak",
            "Contrast": "1,000,000:1",
            "HDR": "Extreme Dynamic Range"
        },
        tags: ["6k", "xdr", "professional"],
        inStock: true
    },
    {
        id: "lg-ultrafine-5k",
        name: "LG UltraFine 5K Display",
        description: "27-inch 5K IPS display with Thunderbolt 3 connectivity, perfect for Mac.",
        price: 119990,
        currency: "INR",
        category: "Monitors",
        brand: "LG",
        image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800",
        rating: 4.5,
        reviewCount: 876,
        specs: {
            "Display": "27\" 5K IPS",
            "Resolution": "5120 x 2880",
            "Connection": "Thunderbolt 3",
            "Brightness": "500 nits",
            "Charging": "94W via USB-C"
        },
        tags: ["5k", "thunderbolt", "mac"],
        inStock: true
    },
    {
        id: "samsung-odyssey-g9",
        name: "Samsung Odyssey G9 49\"",
        description: "Mind-bending 49-inch curved gaming monitor with 240Hz and 1ms response.",
        price: 149990,
        currency: "INR",
        category: "Monitors",
        brand: "Samsung",
        image: "https://images.unsplash.com/photo-1616763355548-1b606f439f86?w=800",
        rating: 4.7,
        reviewCount: 2341,
        specs: {
            "Display": "49\" Super Ultra-Wide",
            "Resolution": "5120 x 1440",
            "Refresh": "240Hz",
            "Response": "1ms",
            "Curve": "1000R"
        },
        tags: ["gaming", "ultrawide", "curved"],
        inStock: true
    },
    {
        id: "dell-ultrasharp-32-4k",
        name: "Dell UltraSharp 32\" 4K USB-C Hub Monitor",
        description: "32-inch 4K UHD display with USB-C hub for productivity and color accuracy.",
        price: 74990,
        currency: "INR",
        category: "Monitors",
        brand: "Dell",
        image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800",
        rating: 4.6,
        reviewCount: 1567,
        specs: {
            "Display": "32\" 4K UHD IPS",
            "Resolution": "3840 x 2160",
            "Hub": "USB-C with 90W PD",
            "Color": "100% sRGB, 98% DCI-P3",
            "HDR": "HDR400"
        },
        tags: ["4k", "usb-c", "productivity"],
        inStock: true
    },
    {
        id: "asus-proart-27",
        name: "ASUS ProArt PA279CRV",
        description: "27-inch 4K professional monitor with Calman Verified color accuracy.",
        price: 64990,
        currency: "INR",
        category: "Monitors",
        brand: "ASUS",
        image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800",
        rating: 4.7,
        reviewCount: 987,
        specs: {
            "Display": "27\" 4K UHD IPS",
            "Resolution": "3840 x 2160",
            "Color": "99% DCI-P3, Delta E<2",
            "Connection": "USB-C 96W PD",
            "Features": "Hardware Calibration"
        },
        tags: ["4k", "professional", "creator"],
        inStock: true
    },

    // ═══════════════════════════════════════════════════════════════
    // KEYBOARDS
    // ═══════════════════════════════════════════════════════════════
    {
        id: "logitech-mx-keys-s",
        name: "Logitech MX Keys S",
        description: "Premium wireless illuminated keyboard with Smart Actions and multi-device support.",
        price: 12995,
        currency: "INR",
        category: "Keyboards",
        brand: "Logitech",
        image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800",
        rating: 4.7,
        reviewCount: 3456,
        specs: {
            "Type": "Low-profile membrane",
            "Backlight": "Smart Illumination",
            "Connection": "Bluetooth + USB",
            "Battery": "10 days (5 months backlit off)",
            "Features": "Easy-Switch, Smart Actions"
        },
        tags: ["wireless", "productivity", "backlit"],
        inStock: true
    },
    {
        id: "keychron-k2-pro",
        name: "Keychron K2 Pro",
        description: "75% wireless mechanical keyboard with hot-swappable switches and QMK/VIA support.",
        price: 8999,
        currency: "INR",
        category: "Keyboards",
        brand: "Keychron",
        image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800",
        rating: 4.6,
        reviewCount: 2134,
        specs: {
            "Type": "Mechanical (Gateron Pro)",
            "Layout": "75% Compact",
            "Connection": "Bluetooth 5.1 + USB-C",
            "Battery": "4000mAh",
            "Features": "Hot-swap, RGB, QMK/VIA"
        },
        tags: ["mechanical", "wireless", "hot-swap"],
        inStock: true
    },
    {
        id: "razer-blackwidow-v4",
        name: "Razer BlackWidow V4 Pro",
        description: "Flagship mechanical gaming keyboard with Green switches and full RGB.",
        price: 22999,
        currency: "INR",
        category: "Keyboards",
        brand: "Razer",
        image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800",
        rating: 4.5,
        reviewCount: 1876,
        specs: {
            "Type": "Mechanical (Razer Green)",
            "Layout": "Full-size with Command Dial",
            "Backlight": "Razer Chroma RGB",
            "Wrist Rest": "Magnetic Leatherette",
            "Features": "Multimedia Keys, Macro"
        },
        tags: ["gaming", "mechanical", "rgb"],
        inStock: true
    },
    {
        id: "apple-magic-keyboard-ipad",
        name: "Apple Magic Keyboard for iPad Pro",
        description: "Floating design with backlit keys, trackpad, and USB-C passthrough charging.",
        price: 31900,
        currency: "INR",
        category: "Keyboards",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800",
        rating: 4.4,
        reviewCount: 1543,
        specs: {
            "Compatible": "iPad Pro 11\" & 12.9\"",
            "Trackpad": "Built-in Multi-Touch",
            "Backlight": "Backlit keys",
            "Ports": "USB-C passthrough",
            "Design": "Floating cantilever"
        },
        tags: ["ipad", "trackpad", "premium"],
        inStock: true
    },
    {
        id: "nuphy-air75-v2",
        name: "NuPhy Air75 V2",
        description: "Ultra-slim wireless mechanical keyboard with Gateron switches and RGB.",
        price: 9499,
        currency: "INR",
        category: "Keyboards",
        brand: "NuPhy",
        image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800",
        rating: 4.6,
        reviewCount: 1234,
        specs: {
            "Type": "Low-profile Mechanical",
            "Switches": "Gateron X V2",
            "Layout": "75%",
            "Connection": "2.4G + Bluetooth + USB-C",
            "Battery": "2500mAh"
        },
        tags: ["mechanical", "low-profile", "wireless"],
        inStock: true
    },

    // ═══════════════════════════════════════════════════════════════
    // MICE
    // ═══════════════════════════════════════════════════════════════
    {
        id: "logitech-mx-master-3s",
        name: "Logitech MX Master 3S",
        description: "The ultimate productivity mouse with 8K DPI, quiet clicks, and MagSpeed scrolling.",
        price: 10995,
        currency: "INR",
        category: "Mice",
        brand: "Logitech",
        image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=800",
        rating: 4.8,
        reviewCount: 5678,
        specs: {
            "Sensor": "8000 DPI",
            "Buttons": "7 programmable",
            "Connection": "Bluetooth + USB",
            "Battery": "70 days",
            "Features": "MagSpeed Wheel, Quiet Clicks"
        },
        tags: ["productivity", "ergonomic", "wireless"],
        inStock: true
    },
    {
        id: "logitech-g-pro-x-superlight",
        name: "Logitech G Pro X Superlight 2",
        description: "Ultra-lightweight wireless gaming mouse at just 60g with HERO 2 sensor.",
        price: 15995,
        currency: "INR",
        category: "Mice",
        brand: "Logitech",
        image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=800",
        rating: 4.9,
        reviewCount: 3421,
        specs: {
            "Sensor": "HERO 2 32K DPI",
            "Weight": "60g",
            "Battery": "95 hours",
            "Connection": "LIGHTSPEED Wireless",
            "Features": "Zero-additive PTFE feet"
        },
        tags: ["gaming", "esports", "ultralight"],
        inStock: true
    },
    {
        id: "razer-deathadder-v3",
        name: "Razer DeathAdder V3 Pro",
        description: "Iconic ergonomic gaming mouse now wireless with Focus Pro 30K sensor.",
        price: 14999,
        currency: "INR",
        category: "Mice",
        brand: "Razer",
        image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=800",
        rating: 4.7,
        reviewCount: 2876,
        specs: {
            "Sensor": "Focus Pro 30K DPI",
            "Weight": "63g",
            "Battery": "90 hours",
            "Connection": "HyperSpeed Wireless",
            "Switches": "Gen-3 Optical"
        },
        tags: ["gaming", "ergonomic", "wireless"],
        inStock: true
    },
    {
        id: "apple-magic-trackpad",
        name: "Apple Magic Trackpad",
        description: "Large Multi-Touch surface with Force Touch and edge-to-edge glass.",
        price: 12500,
        currency: "INR",
        category: "Mice",
        brand: "Apple",
        image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=800",
        rating: 4.5,
        reviewCount: 2341,
        specs: {
            "Surface": "Multi-Touch glass",
            "Features": "Force Touch, gestures",
            "Connection": "Bluetooth + USB-C",
            "Battery": "1 month per charge",
            "Compatibility": "Mac, iPad"
        },
        tags: ["trackpad", "gesture", "wireless"],
        inStock: true
    },
    {
        id: "steelseries-aerox-5",
        name: "SteelSeries Aerox 5 Wireless",
        description: "Ultralight wireless gaming mouse with 9 programmable buttons and RGB.",
        price: 11999,
        currency: "INR",
        category: "Mice",
        brand: "SteelSeries",
        image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=800",
        rating: 4.5,
        reviewCount: 1234,
        specs: {
            "Sensor": "TrueMove Air 18K DPI",
            "Weight": "74g",
            "Battery": "180 hours",
            "Buttons": "9 programmable",
            "Features": "IP54 Water Resistant"
        },
        tags: ["gaming", "lightweight", "wireless"],
        inStock: true
    },

    // ═══════════════════════════════════════════════════════════════
    // PC COMPONENTS - GPUs
    // ═══════════════════════════════════════════════════════════════
    {
        id: "nvidia-rtx-4090",
        name: "NVIDIA GeForce RTX 4090 Founders",
        description: "The ultimate GPU. 24GB GDDR6X, DLSS 3, ray tracing for 8K gaming.",
        price: 189990,
        currency: "INR",
        category: "PC Components",
        brand: "NVIDIA",
        image: "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800",
        rating: 4.9,
        reviewCount: 1234,
        specs: {
            "VRAM": "24GB GDDR6X",
            "Cores": "16384 CUDA",
            "Boost": "2.52 GHz",
            "Power": "450W TDP",
            "Features": "DLSS 3, RT, Ada Lovelace"
        },
        tags: ["flagship", "gaming", "creator"],
        inStock: true
    },
    {
        id: "nvidia-rtx-4080-super",
        name: "NVIDIA GeForce RTX 4080 SUPER",
        description: "High-end gaming GPU with 16GB GDDR6X and DLSS 3 Frame Generation.",
        price: 109990,
        currency: "INR",
        category: "PC Components",
        brand: "NVIDIA",
        image: "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800",
        rating: 4.8,
        reviewCount: 2341,
        specs: {
            "VRAM": "16GB GDDR6X",
            "Cores": "10240 CUDA",
            "Boost": "2.55 GHz",
            "Power": "320W TDP",
            "Features": "DLSS 3, RT, Ada Lovelace"
        },
        tags: ["high-end", "gaming", "4k"],
        inStock: true
    },
    {
        id: "nvidia-rtx-4070-ti-super",
        name: "NVIDIA GeForce RTX 4070 Ti SUPER",
        description: "Sweet spot for 1440p gaming with 16GB VRAM and DLSS 3.",
        price: 84990,
        currency: "INR",
        category: "PC Components",
        brand: "NVIDIA",
        image: "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800",
        rating: 4.7,
        reviewCount: 1876,
        specs: {
            "VRAM": "16GB GDDR6X",
            "Cores": "8448 CUDA",
            "Boost": "2.61 GHz",
            "Power": "285W TDP",
            "Features": "DLSS 3, RT"
        },
        tags: ["mid-high", "1440p", "value"],
        inStock: true
    },
    {
        id: "amd-rx-7900-xtx",
        name: "AMD Radeon RX 7900 XTX",
        description: "AMD's flagship with 24GB GDDR6, RDNA 3, and raytracing.",
        price: 99990,
        currency: "INR",
        category: "PC Components",
        brand: "AMD",
        image: "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800",
        rating: 4.6,
        reviewCount: 1543,
        specs: {
            "VRAM": "24GB GDDR6",
            "Cores": "6144 Stream",
            "Boost": "2.5 GHz",
            "Power": "355W TDP",
            "Features": "FSR 3, Raytracing, RDNA 3"
        },
        tags: ["flagship", "gaming", "amd"],
        inStock: true
    },

    // ═══════════════════════════════════════════════════════════════
    // PC COMPONENTS - CPUs
    // ═══════════════════════════════════════════════════════════════
    {
        id: "intel-i9-14900k",
        name: "Intel Core i9-14900K",
        description: "24 cores, 32 threads, up to 6.0 GHz. The fastest gaming CPU.",
        price: 58990,
        currency: "INR",
        category: "PC Components",
        brand: "Intel",
        image: "https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=800",
        rating: 4.7,
        reviewCount: 1234,
        specs: {
            "Cores": "24 (8P + 16E)",
            "Threads": "32",
            "Clock": "Up to 6.0 GHz",
            "TDP": "125W (253W Turbo)",
            "Socket": "LGA 1700"
        },
        tags: ["flagship", "gaming", "overclocking"],
        inStock: true
    },
    {
        id: "intel-i7-14700k",
        name: "Intel Core i7-14700K",
        description: "20 cores for gaming and productivity. Great price-to-performance.",
        price: 42990,
        currency: "INR",
        category: "PC Components",
        brand: "Intel",
        image: "https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=800",
        rating: 4.7,
        reviewCount: 2341,
        specs: {
            "Cores": "20 (8P + 12E)",
            "Threads": "28",
            "Clock": "Up to 5.6 GHz",
            "TDP": "125W (253W Turbo)",
            "Socket": "LGA 1700"
        },
        tags: ["high-end", "gaming", "value"],
        inStock: true
    },
    {
        id: "amd-ryzen-9-7950x3d",
        name: "AMD Ryzen 9 7950X3D",
        description: "The ultimate gaming CPU with 3D V-Cache. 16 cores, 144MB cache.",
        price: 64990,
        currency: "INR",
        category: "PC Components",
        brand: "AMD",
        image: "https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=800",
        rating: 4.9,
        reviewCount: 987,
        specs: {
            "Cores": "16",
            "Threads": "32",
            "Cache": "144MB (96MB 3D V-Cache)",
            "Clock": "Up to 5.7 GHz",
            "Socket": "AM5"
        },
        tags: ["flagship", "gaming", "3d-cache"],
        inStock: true
    },
    {
        id: "amd-ryzen-7-7800x3d",
        name: "AMD Ryzen 7 7800X3D",
        description: "Best gaming CPU for the money with 96MB 3D V-Cache.",
        price: 39990,
        currency: "INR",
        category: "PC Components",
        brand: "AMD",
        image: "https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=800",
        rating: 4.9,
        reviewCount: 3456,
        specs: {
            "Cores": "8",
            "Threads": "16",
            "Cache": "104MB (96MB 3D V-Cache)",
            "Clock": "Up to 5.0 GHz",
            "Socket": "AM5"
        },
        tags: ["gaming", "3d-cache", "bestseller"],
        inStock: true
    },

    // ═══════════════════════════════════════════════════════════════
    // PC COMPONENTS - STORAGE
    // ═══════════════════════════════════════════════════════════════
    {
        id: "samsung-990-pro-2tb",
        name: "Samsung 990 PRO 2TB NVMe",
        description: "Ultra-fast PCIe 4.0 NVMe SSD with 7450 MB/s reads.",
        price: 17990,
        currency: "INR",
        category: "PC Components",
        brand: "Samsung",
        image: "https://images.unsplash.com/photo-1597848212624-a19eb35e2651?w=800",
        rating: 4.8,
        reviewCount: 2341,
        specs: {
            "Capacity": "2TB",
            "Interface": "PCIe 4.0 x4 NVMe",
            "Read": "7450 MB/s",
            "Write": "6900 MB/s",
            "Endurance": "1200 TBW"
        },
        tags: ["nvme", "fast", "gaming"],
        inStock: true
    },
    {
        id: "wd-black-sn850x-2tb",
        name: "WD Black SN850X 2TB",
        description: "Designed for gaming with 7300 MB/s and Game Mode 2.0.",
        price: 15990,
        currency: "INR",
        category: "PC Components",
        brand: "WD",
        image: "https://images.unsplash.com/photo-1597848212624-a19eb35e2651?w=800",
        rating: 4.7,
        reviewCount: 1876,
        specs: {
            "Capacity": "2TB",
            "Interface": "PCIe 4.0 x4 NVMe",
            "Read": "7300 MB/s",
            "Write": "6600 MB/s",
            "Features": "Game Mode 2.0"
        },
        tags: ["nvme", "gaming", "value"],
        inStock: true
    },

    // ═══════════════════════════════════════════════════════════════
    // GAMING ACCESSORIES
    // ═══════════════════════════════════════════════════════════════
    {
        id: "elgato-stream-deck-mk2",
        name: "Elgato Stream Deck MK.2",
        description: "15 customizable LCD keys for streaming, productivity, and smart home control.",
        price: 14999,
        currency: "INR",
        category: "Accessories",
        brand: "Elgato",
        image: "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=800",
        rating: 4.8,
        reviewCount: 2341,
        specs: {
            "Keys": "15 LCD keys",
            "Connection": "USB-C",
            "Software": "Stream Deck app",
            "Plugins": "Thousands available",
            "Stand": "Magnetic detachable"
        },
        tags: ["streaming", "productivity", "customizable"],
        inStock: true
    },
    {
        id: "razer-huntsman-mini",
        name: "Razer Huntsman Mini 60%",
        description: "Compact 60% gaming keyboard with optical switches.",
        price: 11999,
        currency: "INR",
        category: "Keyboards",
        brand: "Razer",
        image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800",
        rating: 4.6,
        reviewCount: 1543,
        specs: {
            "Type": "Optical Linear",
            "Layout": "60% Compact",
            "Backlight": "Razer Chroma RGB",
            "Cable": "Detachable USB-C",
            "Features": "PBT Keycaps"
        },
        tags: ["gaming", "compact", "optical"],
        inStock: true
    },
    {
        id: "corsair-k100-rgb",
        name: "Corsair K100 RGB",
        description: "Flagship mechanical keyboard with optical-mechanical switches and iCUE Nexus.",
        price: 21999,
        currency: "INR",
        category: "Keyboards",
        brand: "Corsair",
        image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800",
        rating: 4.7,
        reviewCount: 1234,
        specs: {
            "Type": "OPX Optical-Mechanical",
            "Layout": "Full-size",
            "Backlight": "RGB per-key",
            "Wrist Rest": "Magnetic plush",
            "Features": "iCUE Nexus Control Wheel"
        },
        tags: ["gaming", "premium", "nexus"],
        inStock: true
    },
    {
        id: "secretlab-titan-evo",
        name: "Secretlab TITAN Evo 2025",
        description: "Premium gaming chair with 4-way lumbar support and CloudSwap armrests.",
        price: 44999,
        currency: "INR",
        category: "Accessories",
        brand: "Secretlab",
        image: "https://images.unsplash.com/photo-1598550476439-6847785fcea6?w=800",
        rating: 4.8,
        reviewCount: 5678,
        specs: {
            "Material": "NEO Hybrid Leatherette",
            "Lumbar": "4-Way L-ADAPT",
            "Armrests": "4D CloudSwap",
            "Recline": "Up to 165°",
            "Weight Capacity": "130kg"
        },
        tags: ["gaming-chair", "ergonomic", "premium"],
        inStock: true
    },
    {
        id: "rode-psa1-plus",
        name: "Rode PSA1+ Boom Arm",
        description: "Professional broadcast studio arm for microphones up to 1.2kg.",
        price: 9999,
        currency: "INR",
        category: "Accessories",
        brand: "Rode",
        image: "https://images.unsplash.com/photo-1598653222000-6b7b7a552625?w=800",
        rating: 4.8,
        reviewCount: 1876,
        specs: {
            "Capacity": "Up to 1.2kg",
            "Reach": "820mm horizontal",
            "Rotation": "360°",
            "Features": "Internal cable routing",
            "Mount": "Desk clamp or insert"
        },
        tags: ["streaming", "podcast", "professional"],
        inStock: true
    },
    {
        id: "elgato-key-light",
        name: "Elgato Key Light",
        description: "Professional studio lighting for streaming. 2800 lumens, app controlled.",
        price: 18999,
        currency: "INR",
        category: "Accessories",
        brand: "Elgato",
        image: "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=800",
        rating: 4.7,
        reviewCount: 1234,
        specs: {
            "Brightness": "2800 lumens",
            "Color Temp": "2900K - 7000K",
            "Control": "Wi-Fi app control",
            "Mount": "Desk clamp included",
            "Size": "35 x 25 cm panel"
        },
        tags: ["streaming", "lighting", "professional"],
        inStock: true
    }
];

// Helper functions
export function getProductById(id: string): Product | undefined {
    return productCatalog.find(p => p.id === id);
}

export function getProductsByCategory(category: string): Product[] {
    return productCatalog.filter(p => p.category.toLowerCase() === category.toLowerCase());
}

export function searchProducts(query: string, maxPrice?: number): Product[] {
    const q = query.toLowerCase();
    return productCatalog.filter(p => {
        const matchesQuery =
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.tags.some(t => t.toLowerCase().includes(q));

        const matchesPrice = maxPrice ? p.price <= maxPrice : true;

        return matchesQuery && matchesPrice;
    });
}

export function getSimilarProducts(productId: string, limit = 4): Product[] {
    const product = getProductById(productId);
    if (!product) return [];

    return productCatalog
        .filter(p => p.id !== productId && (p.category === product.category || p.brand === product.brand))
        .slice(0, limit);
}

export function getCategories(): string[] {
    return [...new Set(productCatalog.map(p => p.category))];
}

export function getBrands(): string[] {
    return [...new Set(productCatalog.map(p => p.brand))];
}
