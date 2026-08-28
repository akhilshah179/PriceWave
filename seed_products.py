import sqlite3
import json
from datetime import datetime, timedelta

CATEGORIES = [
    {"name": "Electronics", "slug": "electronics", "description": "Laptops, Mobiles, Headphones & Accessories", "image_url": "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=400&h=300&fit=crop"},
    {"name": "Clothing", "slug": "clothing", "description": "Men & Women Fashion & Accessories", "image_url": "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=400&h=300&fit=crop"},
    {"name": "Home & Garden", "slug": "home-garden", "description": "Appliances, Decor & Kitchenware", "image_url": "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&h=300&fit=crop"},
    {"name": "Beauty", "slug": "beauty", "description": "Skincare, Makeup & Personal Care", "image_url": "https://images.unsplash.com/photo-1586495777744-4e6232bf2223?w=400&h=300&fit=crop"},
    {"name": "Sports", "slug": "sports", "description": "Fitness Equipment, Athletic Apparel & Outdoor Gear", "image_url": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=300&fit=crop"},
    {"name": "Books", "slug": "books", "description": "Best-sellers, Fiction, Non-Fiction & Tech", "image_url": "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=300&fit=crop"},
    {"name": "Toys", "slug": "toys", "description": "Games, Building Sets & Collectibles", "image_url": "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=400&h=300&fit=crop"}
]

# (Name, Description, Base Price, Current Price, Stock, Category, Subcategory, Brand, Product Type, Rating, Review Count, Image URL, Additional Images, Specs, Variants)
PRODUCTS = [
    # ELECTRONICS - Laptops
    ("Apple MacBook Air M2 13-inch",
     "Supercharged by M2 chip with 8-core CPU and 10-core GPU, Liquid Retina display, Silent fanless design.",
     1199.00, 1099.00, 45, "Electronics", "Laptops", "Apple", "Laptop", 4.9, 142,
     "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&h=400&fit=crop",
     ["https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=500&h=400&fit=crop"],
     {"Processor": "Apple M2 Chip", "RAM": "8GB Unified", "Storage": "256GB SSD", "Display": "13.6-inch Liquid Retina", "Battery Life": "Up to 18 Hours", "Weight": "1.24 kg"},
     [
         ("APP-MAC-M2-8-256", "8GB RAM / 256GB SSD", {"RAM": "8GB", "Storage": "256GB SSD"}, 0.0, 45),
         ("APP-MAC-M2-16-512", "16GB RAM / 512GB SSD", {"RAM": "16GB", "Storage": "512GB SSD"}, 200.0, 30),
         ("APP-MAC-M2-24-1TB", "24GB RAM / 1TB SSD", {"RAM": "24GB", "Storage": "1TB SSD"}, 500.0, 15)
     ]),
    
    ("Dell XPS 15 OLED Laptop",
     "Intel Core i7 13th Gen, 16GB DDR5 RAM, 512GB SSD, 15.6-inch 3.5K OLED Touch display, NVIDIA RTX 4050.",
     1799.00, 1649.00, 30, "Electronics", "Laptops", "Dell", "Laptop", 4.7, 89,
     "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=500&h=400&fit=crop",
     ["https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&h=400&fit=crop"],
     {"Processor": "Intel Core i7-13700H", "RAM": "16GB DDR5", "Storage": "512GB PCIe SSD", "Graphics": "NVIDIA GeForce RTX 4050", "Display": "15.6-inch 3.5K OLED Touch"},
     [
         ("DELL-XPS15-16-512", "16GB RAM / 512GB SSD", {"RAM": "16GB", "Storage": "512GB SSD"}, 0.0, 20),
         ("DELL-XPS15-32-1TB", "32GB RAM / 1TB SSD", {"RAM": "32GB", "Storage": "1TB SSD"}, 350.0, 10)
     ]),
    
    ("ASUS ROG Zephyrus G14 Gaming Laptop",
     "AMD Ryzen 9, 16GB RAM, 1TB NVMe SSD, RTX 4060 graphics, 165Hz ROG Nebula Display.",
     1499.00, 1349.00, 25, "Electronics", "Laptops", "ASUS", "Gaming Laptop", 4.8, 110,
     "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500&h=400&fit=crop", [],
     {"Processor": "AMD Ryzen 9 7940HS", "RAM": "16GB DDR5", "Storage": "1TB M.2 NVMe", "Graphics": "NVIDIA RTX 4060 8GB", "Refresh Rate": "165Hz"},
     [
         ("ASUS-ROG-G14-16-1TB", "16GB RAM / 1TB SSD", {"RAM": "16GB", "Storage": "1TB SSD"}, 0.0, 15),
         ("ASUS-ROG-G14-32-2TB", "32GB RAM / 2TB SSD", {"RAM": "32GB", "Storage": "2TB SSD"}, 400.0, 10)
     ]),

    # ELECTRONICS - Mobiles
    ("Apple iPhone 15 Pro Max 256GB",
     "Titanium design, A17 Pro chip, 48MP main camera with 5x Telephoto zoom, Action button.",
     1199.00, 1149.00, 50, "Electronics", "Mobiles", "Apple", "Smartphone", 4.9, 310,
     "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500&h=400&fit=crop",
     ["https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=500&h=400&fit=crop"],
     {"Processor": "Apple A17 Pro", "Display": "6.7-inch Super Retina XDR ProMotion", "Camera": "48MP Main + 12MP Ultra Wide + 12MP 5x Telephoto", "Material": "Titanium Frame"},
     [
         ("APP-IP15-256GB", "256GB / Titanium Black", {"Storage": "256GB", "Color": "Titanium Black"}, 0.0, 25),
         ("APP-IP15-512GB", "512GB / Titanium Natural", {"Storage": "512GB", "Color": "Titanium Natural"}, 200.0, 15),
         ("APP-IP15-1TB", "1TB / Titanium White", {"Storage": "1TB", "Color": "Titanium White"}, 400.0, 10)
     ]),

    ("Samsung Galaxy S24 Ultra 5G",
     "Snapdragon 8 Gen 3 for Galaxy, 200MP camera, built-in S Pen, Galaxy AI features, 5000mAh battery.",
     1299.00, 1199.00, 40, "Electronics", "Mobiles", "Samsung", "Smartphone", 4.8, 240,
     "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500&h=400&fit=crop", [],
     {"Processor": "Snapdragon 8 Gen 3", "Display": "6.8-inch Dynamic AMOLED 2X 120Hz", "Camera": "200MP Quad Camera", "Stylus": "Built-in S Pen"},
     [
         ("SAM-S24U-256GB", "256GB / Titanium Gray", {"Storage": "256GB", "Color": "Titanium Gray"}, 0.0, 25),
         ("SAM-S24U-512GB", "512GB / Titanium Violet", {"Storage": "512GB", "Color": "Titanium Violet"}, 180.0, 15)
     ]),

    # ELECTRONICS - Headphones
    ("Sony WH-1000XM5 Noise Canceling Headphones",
     "Industry-leading noise cancellation, 30-hour battery life, multipoint Bluetooth connection, crystal clear call quality.",
     399.00, 329.00, 85, "Electronics", "Headphones", "Sony", "Headphones", 4.9, 450,
     "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=400&fit=crop",
     ["https://images.unsplash.com/photo-1583394838336-acd977736f90?w=500&h=400&fit=crop"],
     {"Noise Cancellation": "Dual Processor Auto NC", "Battery Life": "Up to 30 Hours", "Connectivity": "Bluetooth 5.2 Multipoint", "Drivers": "30mm Precision Engineered"},
     [
         ("SONY-XM5-BLK", "Black Edition", {"Color": "Black"}, 0.0, 50),
         ("SONY-XM5-SLV", "Silver Edition", {"Color": "Silver"}, 0.0, 35)
     ]),

    ("Apple AirPods Pro 2nd Gen",
     "Active Noise Cancellation, Transparency mode, Personalized Spatial Audio, MagSafe Charging Case USB-C.",
     249.00, 219.00, 100, "Electronics", "Headphones", "Apple", "Earbuds", 4.8, 520,
     "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=500&h=400&fit=crop", [],
     {"Chip": "Apple H2 Headphone Chip", "Noise Cancellation": "Active Noise Cancellation + Adaptive Audio", "Charging Case": "MagSafe (USB-C) with Speaker & Lanyard Loop"},
     [
         ("APP-AIRPODS-PRO2", "Standard White USB-C", {"Color": "White", "Connector": "USB-C"}, 0.0, 100)
     ]),

    # CLOTHING - Mens & Womens
    ("Men's Premium Cotton Denim Jacket",
     "Classic vintage denim jacket with brass buttons, durable 100% cotton fabric, dual chest pockets.",
     89.00, 69.00, 120, "Clothing", "Mens", "Levi's", "Jacket", 4.6, 98,
     "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500&h=400&fit=crop", [],
     {"Material": "100% Heavyweight Cotton Denim", "Fit": "Regular Classic", "Closure": "Button Front", "Care": "Machine Wash Cold"},
     [
         ("LEVI-DJ-M", "Medium Size", {"Size": "M"}, 0.0, 40),
         ("LEVI-DJ-L", "Large Size", {"Size": "L"}, 0.0, 50),
         ("LEVI-DJ-XL", "X-Large Size", {"Size": "XL"}, 0.0, 30)
     ])
]

conn = sqlite3.connect("test.db")
cur = conn.cursor()

# Ensure Tables exist
cur.execute("""
CREATE TABLE IF NOT EXISTS product_variants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    sku TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    attributes TEXT,
    price_modifier REAL DEFAULT 0.0,
    base_price REAL NOT NULL,
    current_price REAL NOT NULL,
    stock INTEGER DEFAULT 50,
    reserved_stock INTEGER DEFAULT 0,
    sold_stock INTEGER DEFAULT 0,
    images TEXT,
    is_active INTEGER DEFAULT 1,
    FOREIGN KEY (product_id) REFERENCES products (id)
);
""")

# Seed Categories
for cat in CATEGORIES:
    cur.execute("""
        INSERT OR IGNORE INTO categories (name, slug, description, image_url)
        VALUES (?, ?, ?, ?)
    """, (cat["name"], cat["slug"], cat["description"], cat["image_url"]))

# Clear old products & variants for seed refresh
cur.execute("DELETE FROM product_variants")
cur.execute("DELETE FROM products")

for p in PRODUCTS:
    name, desc, base_p, curr_p, stock, cat, subcat, brand, ptype, rating, rcount, img, add_imgs, specs_dict, variants_list = p
    imgs_json = json.dumps([img] + add_imgs)
    specs_json = json.dumps(specs_dict)
    
    cur.execute("""
        INSERT INTO products (name, description, base_price, current_price, stock, available_stock, category, subcategory, brand, product_type, rating, review_count, image_url, images, specifications, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'approved')
    """, (name, desc, base_p, curr_p, stock, stock, cat, subcat, brand, ptype, rating, rcount, img, imgs_json, specs_json))
    
    product_id = cur.lastrowid
    
    # Insert variants for this product
    for v in variants_list:
        sku, vname, attrs_dict, price_mod, vstock = v
        v_base_p = base_p + price_mod
        v_curr_p = curr_p + price_mod
        attrs_json = json.dumps(attrs_dict)
        
        cur.execute("""
            INSERT INTO product_variants (product_id, sku, name, attributes, price_modifier, base_price, current_price, stock, is_active)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
        """, (product_id, sku, vname, attrs_json, price_mod, v_base_p, v_curr_p, vstock))

# Seed Today's Deals for top discounted products
cur.execute("DELETE FROM deals")
cur.execute("SELECT id, name, base_price, current_price FROM products WHERE current_price < base_price LIMIT 6")
top_discounted = cur.fetchall()

now = datetime.utcnow()
end = now + timedelta(hours=12, minutes=45)

for prod in top_discounted:
    pid, pname, bp, cp = prod
    disc_pct = round(((bp - cp) / bp) * 100, 1)
    cur.execute("""
        INSERT INTO deals (product_id, discount_percentage, deal_price, start_time, end_time, is_active)
        VALUES (?, ?, ?, ?, ?, 1)
    """, (pid, disc_pct, cp, now.isoformat(), end.isoformat()))

conn.commit()
print(f"Successfully seeded {len(CATEGORIES)} categories, {len(PRODUCTS)} products with variants & specifications, and active deals!")
conn.close()
