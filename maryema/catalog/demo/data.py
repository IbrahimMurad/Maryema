"""The prototype's catalog, word for word: what `seed_demo` loads."""

# key: (Arabic, English, hex)
COLORS = {
    "coral": ("مرجاني", "Coral", "#D08478"),
    "mauve": ("موف", "Mauve", "#A9799A"),
    "charcoal": ("فحمي", "Charcoal", "#453F3D"),
    "butter": ("زبدة", "Butter", "#F0D9A8"),
    "beige": ("بيج", "Beige", "#D9C2A7"),
    "black": ("أسود", "Black", "#211D1C"),
    "navy": ("كحلي", "Navy", "#2F3A56"),
    "rose": ("روز", "Rose", "#E3A9A0"),
    "brown": ("بني", "Brown", "#6B4A3A"),
    "lilac": ("ليلكي", "Lilac", "#C9B3D6"),
}

# key: (Arabic, English, group), in shopper order
SIZES = {
    "one": ("مقاس واحد", "One size", "one"),
    "free": ("فري سايز", "Free size", "free"),
    "S": ("S", "S", "letters"),
    "M": ("M", "M", "letters"),
    "L": ("L", "L", "letters"),
    "XL": ("XL", "XL", "letters"),
    "52": ("52", "52", "length"),
    "54": ("54", "54", "length"),
    "56": ("56", "56", "length"),
    "58": ("58", "58", "length"),
}

# fmt: off
# key: (Arabic, English, size guide, tile drawing, sub-categories)
# tile drawing: (kind, hijab, outfit, trim, crop view or "")
CATEGORIES = {
    "hijabs": (
        "طرح",
        "Hijabs",
        "one",
        ("tunic", "#D08478", "#E9DCCB", "#453F3D", "22 8 76 104"),
        {"jersey": ("جيرسيه", "Jersey"), "chiffon": ("شيفون", "Chiffon"), "cotton": ("قطن", "Cotton")},
    ),
    "khimars": (
        "خمارات",
        "Khimars",
        "khimar",
        ("khimar", "#A9799A", "#E9DCCB", "#D08478", "8 6 104 150"),
        {"two": ("طبقتين", "Two layers"), "single": ("طبقة واحدة", "Single layer")},
    ),
    "abayas": (
        "عبايات",
        "Abayas",
        "length",
        ("abaya", "#D9C2A7", "#453F3D", "#D08478", ""),
        {"daily": ("يومي", "Everyday"), "evening": ("سهرة", "Evening")},
    ),
    "isdals": (
        "إسدالات",
        "Prayer wear",
        "free",
        ("isdal", "#C9B3D6", "#C9B3D6", "#453F3D", ""),
        {},
    ),
    "dresses": (
        "فساتين",
        "Dresses",
        "dress",
        ("dress", "#A9799A", "#D08478", "#453F3D", ""),
        {},
    ),
}

# key: (Arabic, English, {value key: (Arabic, English)})
ATTRIBUTES = {
    "material": (
        "الخامة",
        "Material",
        {
            "jersey": ("جيرسيه", "Jersey"),
            "coolj": ("جيرسيه بارد", "Cool jersey"),
            "chiffon": ("شيفون", "Chiffon"),
            "crepe": ("كريب", "Crepe"),
            "cotton": ("قطن", "Cotton"),
            "linen": ("كتان", "Linen"),
            "viscose": ("فيسكوز", "Viscose"),
        },
    ),
    "sleeves": (
        "الأكمام",
        "Sleeves",
        {"wide": ("واسعة", "Wide"), "cuffed": ("بأساور", "Cuffed"), "long": ("طويلة", "Long")},
    ),
    "season": (
        "الموسم",
        "Season",
        {"summer": ("صيفي", "Summer"), "winter": ("شتوي", "Winter"), "all": ("كل المواسم", "All seasons")},
    ),
    "sheer": (
        "الشفافية",
        "Opacity",
        {"opaque": ("مش شفاف", "Not see-through"), "lined": ("محتاج بطانة", "Needs an underlayer")},
    ),
}

# key: (Arabic description, English description, Arabic care, English care)
TEXTS = {
    "jersey": (
        "طرحة جيرسيه مطفية مش بتزحلق، تتلف بسهولة ومريحة طول اليوم.",
        "A matte jersey hijab that doesn't slip, wraps easily and stays comfortable all day.",
        "جيرسيه قطن 95%. غسيل على 30 درجة ومن غير مبيض.",
        "95% cotton jersey. Wash at 30°C, no bleach.",
    ),
    "chiffon": (
        "شيفون كريب خفيف ومطفي، مش شفاف ومش بيتكرمش.",
        "Light, matte crepe chiffon that is not see-through and resists creases.",
        "شيفون كريب. غسيل يدوي بمية ساقعة.",
        "Crepe chiffon. Hand wash cold.",
    ),
    "cotton": (
        "تريكو قطن ناعم ودافي، معمول للشتا.",
        "Soft, warm cotton knit, made for winter.",
        "قطن 100%. غسيل على 30 درجة.",
        "100% cotton. Wash at 30°C.",
    ),
    "khimar": (
        "خمار بطبقتين بينزل لحد الوسط، بفتحة وش مريحة.",
        "Two layers that fall to the waist, with a comfortable face opening.",
        "جيرسيه بارد. غسيل على 30 درجة.",
        "Cool jersey. Wash at 30°C.",
    ),
    "khimar1": (
        "خمار شيفون طبقة واحدة، خفيف للصيف.",
        "A single-layer chiffon khimar, light for summer.",
        "شيفون. غسيل يدوي بمية ساقعة.",
        "Chiffon. Hand wash cold.",
    ),
    "crepe": (
        "عباية كريب واسعة بأكمام فضفاضة وجيوب جنب.",
        "A loose crepe abaya with wide sleeves and side pockets.",
        "كريب تقيل مش شفاف. غسيل يدوي أو دراي كلين.",
        "Heavy, opaque crepe. Hand wash or dry clean.",
    ),
    "linen": (
        "عباية كتان خفيفة لكل يوم، بزراير من قدام.",
        "A light linen abaya for every day, with front buttons.",
        "كتان وفيسكوز. كوي على حرارة متوسطة.",
        "Linen and viscose. Iron on medium.",
    ),
    "evening": (
        "عباية سهرة بتطريز يدوي على الأكمام.",
        "An evening abaya with hand embroidery on the sleeves.",
        "كريب ناعم وتطريز. دراي كلين بس.",
        "Soft crepe with embroidery. Dry clean only.",
    ),
    "isdal": (
        "إسدال صلاة بطرحة متصلة، بيتلبس في ثانية.",
        "A prayer isdal with an attached hijab, on in a second.",
        "جيرسيه خفيف. غسيل على 30 درجة.",
        "Light jersey. Wash at 30°C.",
    ),
    "isdal2": (
        "إسدال جيرسيه بأكمام وأساور مريحة.",
        "A jersey isdal with sleeves and soft cuffs.",
        "جيرسيه. غسيل على 30 درجة.",
        "Jersey. Wash at 30°C.",
    ),
    "ruffle": (
        "فستان واسع بكشكشة عند الديل وأكمام طويلة.",
        "A loose dress with a ruffled hem and long sleeves.",
        "فيسكوز مطفي. غسيل على 30 درجة.",
        "Matte viscose. Wash at 30°C.",
    ),
    "ldress": (
        "فستان كتان بحزام قماش وجيوب.",
        "A linen dress with a fabric belt and pockets.",
        "كتان. كوي على حرارة متوسطة.",
        "Linen. Iron on medium.",
    ),
}

# (category, sub-category, Arabic, English, price, sale, colours,
#  {size: pieces across all colours}, texts, status, new, attributes)
PRODUCTS = [
    ("hijabs", "jersey", "طرحة جيرسيه مطفية", "Matte jersey hijab", 180, None,
     ["coral", "mauve", "charcoal", "beige", "butter", "navy"], {"one": 20}, "jersey",
     "published", True, "material:jersey season:all sheer:opaque"),
    ("hijabs", "chiffon", "طرحة شيفون كريب", "Crepe chiffon hijab", 150, 120,
     ["rose", "lilac", "beige", "black"], {"one": 8}, "chiffon",
     "published", False, "material:chiffon season:summer sheer:opaque"),
    ("hijabs", "cotton", "طرحة قطن تريكو", "Cotton knit hijab", 160, None,
     ["butter", "brown", "charcoal"], {"one": 15}, "cotton",
     "published", True, "material:cotton season:winter sheer:opaque"),
    ("khimars", "two", "خمار بطبقتين", "Two-layer khimar", 320, None,
     ["black", "mauve", "navy"], {"M": 5, "L": 0}, "khimar",
     "published", True, "material:coolj season:all sheer:opaque"),
    ("khimars", "single", "خمار شيفون خفيف", "Light chiffon khimar", 290, 250,
     ["beige", "rose"], {"M": 4, "L": 2}, "khimar1",
     "published", False, "material:chiffon season:summer sheer:lined"),
    ("abayas", "daily", "عباية كريب بأكمام واسعة", "Wide-sleeve crepe abaya", 850, 720,
     ["charcoal", "mauve", "navy"], {"52": 3, "54": 5, "56": 2, "58": 0}, "crepe",
     "published", False, "material:crepe sleeves:wide season:all sheer:opaque"),
    ("abayas", "daily", "عباية كتان يومي", "Everyday linen abaya", 640, None,
     ["beige", "brown"], {"52": 4, "54": 4, "56": 1, "58": 3}, "linen",
     "published", True, "material:linen material:viscose sleeves:long season:summer sheer:opaque"),
    ("abayas", "evening", "عباية سهرة مطرزة", "Embroidered evening abaya", 1250, None,
     ["black", "navy"], {"54": 2, "56": 2, "58": 1}, "evening",
     "published", False, "material:crepe sleeves:wide season:all sheer:opaque"),
    ("isdals", "", "إسدال صلاة بطرحة", "Prayer isdal with hijab", 380, None,
     ["lilac", "rose", "beige"], {"free": 10}, "isdal",
     "published", False, "material:jersey season:all sheer:opaque"),
    ("isdals", "", "إسدال جيرسيه بكم", "Jersey isdal with sleeves", 420, 360,
     ["charcoal", "mauve"], {"free": 6}, "isdal2",
     "published", False, "material:jersey sleeves:cuffed season:all sheer:opaque"),
    ("dresses", "", "فستان واسع بكشكشة", "Loose ruffle dress", 690, None,
     ["coral", "mauve", "beige"], {"S": 2, "M": 4, "L": 3, "XL": 0}, "ruffle",
     "published", True, "material:viscose sleeves:long season:all sheer:opaque"),
    ("dresses", "", "فستان كتان بحزام", "Belted linen dress", 740, 590,
     ["navy", "butter"], {"S": 1, "M": 2, "L": 2, "XL": 1}, "ldress",
     "published", False, "material:linen sleeves:long season:summer sheer:lined"),
    ("hijabs", "chiffon", "طرحة ساتان لامعة", "", 210, None,
     ["rose", "butter"], {"one": 6}, "",
     "draft", False, ""),
    ("khimars", "single", "خمار بناتي قصير", "Short girls khimar", 290, None,
     [], {}, "",
     "draft", False, ""),
    ("abayas", "evening", "عباية رمضان 2025", "Ramadan 2025 abaya", 980, 690,
     ["black"], {"54": 0, "56": 0}, "evening",
     "archived", False, "material:crepe sleeves:wide season:all sheer:opaque"),
]

# fmt: on

SKINS = ["#F1D3BC", "#D9AE8E", "#B88565"]

STORE = {
    "whatsapp": "201000000000",
    "hours_ar": "يومياً من 12 الظهر لـ 10 بالليل",
    "hours_en": "Daily, 12 noon to 10 pm",
    "delivery_ar": "بنوصل لكل المحافظات خلال 2 لـ 5 أيام، والدفع كاش عند الاستلام.",
    "delivery_en": "Delivery to every governorate in 2 to 5 days, cash on delivery.",
    "exchange_ar": "الاستبدال خلال 7 أيام من الاستلام لو القطعة متلبستش وعليها التيكت.",
    "exchange_en": "Exchange within 7 days of delivery if the piece is unworn and tagged.",
}
