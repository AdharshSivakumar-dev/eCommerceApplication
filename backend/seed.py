"""Seed database with initial data — admin user, 30 products, 3 sample orders."""
import uuid
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from models.user import User
from models.product import Product
from models.order import Order, OrderItem
from models.order_history import OrderHistory
from models.notification import Notification
from services.auth_service import hash_password


def seed_database(db: Session):
    """Seed the database with initial data if it's empty."""
    # Check if already seeded
    if db.query(User).first():
        return

    print("[SEED] Seeding database...")

    # --- Admin User ---
    admin = User(
        name="Admin",
        email="admin@nagari.com",
        password_hash=hash_password("admin@123"),
        role="admin",
    )
    db.add(admin)

    # --- Sample Customer ---
    customer = User(
        name="Walter White",
        email="ww@bb.com",
        password_hash=hash_password("walterwhite123"),
        role="customer",
    )
    db.add(customer)
    db.flush()

    # --- 30 Products across 5 categories (INR prices) ---
    products_data = [
        # Smartphones (6)
        {"name": "iPhone 16 Pro Max", "description": "Latest Apple flagship with A18 Pro chip, 6.9-inch Super Retina XDR display, and 48MP camera system.", "price": 144900, "stock": 25, "category": "Smartphones", "image_url": "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500&h=500&fit=crop"},
        {"name": "Samsung Galaxy S25 Ultra", "description": "Premium Android flagship with Snapdragon 8 Elite, S Pen, 200MP camera, and titanium frame.", "price": 134999, "stock": 18, "category": "Smartphones", "image_url": "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500&h=500&fit=crop"},
        {"name": "Google Pixel 9 Pro", "description": "Google's AI-powered smartphone with Tensor G4 chip, 50MP triple camera, and 7 years of updates.", "price": 109999, "stock": 30, "category": "Smartphones", "image_url": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500&h=500&fit=crop"},
        {"name": "OnePlus 13", "description": "Flagship killer with Snapdragon 8 Elite, 6000mAh battery, and Hasselblad camera tuning.", "price": 69999, "stock": 22, "category": "Smartphones", "image_url": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&h=500&fit=crop"},
        {"name": "iPhone 16", "description": "Apple A18 chip, 48MP Fusion camera, Action button, and all-day battery life.", "price": 79900, "stock": 35, "category": "Smartphones", "image_url": "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500&h=500&fit=crop"},
        {"name": "Samsung Galaxy Z Fold 6", "description": "Foldable smartphone with 7.6-inch Dynamic AMOLED display and Galaxy AI features.", "price": 164999, "stock": 10, "category": "Smartphones", "image_url": "https://images.unsplash.com/photo-1628744448840-55bdb2497bd4?w=500&h=500&fit=crop"},

        # Laptops (6)
        {"name": "MacBook Pro 16 M4 Max", "description": "Apple's most powerful laptop with M4 Max chip, 48GB unified memory, and Liquid Retina XDR display.", "price": 399900, "stock": 12, "category": "Laptops", "image_url": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&h=500&fit=crop"},
        {"name": "Dell XPS 15", "description": "Premium ultrabook with Intel Core Ultra 9, OLED display, and CNC machined aluminum chassis.", "price": 189900, "stock": 15, "category": "Laptops", "image_url": "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=500&h=500&fit=crop"},
        {"name": "ThinkPad X1 Carbon Gen 12", "description": "Business ultrabook with Intel Core Ultra 7, 14-inch 2.8K OLED, and legendary ThinkPad keyboard.", "price": 174900, "stock": 20, "category": "Laptops", "image_url": "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500&h=500&fit=crop"},
        {"name": "ASUS ROG Zephyrus G16", "description": "Gaming laptop with RTX 4090, Intel Core i9, 240Hz OLED display, and AniMe Matrix LED.", "price": 279900, "stock": 8, "category": "Laptops", "image_url": "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500&h=500&fit=crop"},
        {"name": "MacBook Air 15 M3", "description": "Ultra-thin laptop with Apple M3 chip, 15.3-inch Liquid Retina display, 18-hour battery life.", "price": 139900, "stock": 28, "category": "Laptops", "image_url": "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=500&h=500&fit=crop"},
        {"name": "HP Spectre x360 16", "description": "Convertible laptop with Intel Core Ultra, 3K OLED display, and gem-cut design.", "price": 159900, "stock": 14, "category": "Laptops", "image_url": "https://images.unsplash.com/photo-1544731612-de7f96afe55f?w=500&h=500&fit=crop"},

        # Audio (6)
        {"name": "AirPods Pro 3", "description": "Apple's premium earbuds with H3 chip, adaptive audio, personalized spatial audio, and USB-C.", "price": 24900, "stock": 50, "category": "Audio", "image_url": "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=500&h=500&fit=crop"},
        {"name": "Sony WH-1000XM6", "description": "Industry-leading noise cancelling headphones with 40-hour battery and LDAC Hi-Res audio.", "price": 34990, "stock": 35, "category": "Audio", "image_url": "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=500&h=500&fit=crop"},
        {"name": "Bose QuietComfort Ultra", "description": "Premium noise cancelling headphones with immersive audio and CustomTune sound calibration.", "price": 39900, "stock": 25, "category": "Audio", "image_url": "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=500&h=500&fit=crop"},
        {"name": "Samsung Galaxy Buds 3 Pro", "description": "Premium earbuds with intelligent ANC, 360 Audio, and blade-like design with LED lighting.", "price": 19999, "stock": 40, "category": "Audio", "image_url": "https://images.unsplash.com/photo-1590658268037-6bf12f032f55?w=500&h=500&fit=crop"},
        {"name": "Apple AirPods Max 2", "description": "Over-ear headphones with H3 chip, adaptive transparency, USB-C, and computational audio.", "price": 59900, "stock": 15, "category": "Audio", "image_url": "https://images.unsplash.com/photo-1625245488600-f03fef636a3c?w=500&h=500&fit=crop"},
        {"name": "JBL Charge 5 Wi-Fi", "description": "Portable Bluetooth speaker with Wi-Fi streaming, IP67 waterproof, 20-hour battery.", "price": 18995, "stock": 45, "category": "Audio", "image_url": "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500&h=500&fit=crop"},

        # Wearables (6)
        {"name": "Apple Watch Ultra 3", "description": "Rugged smartwatch with S10 chip, 72-hour battery, satellite connectivity, and depth gauge.", "price": 89900, "stock": 20, "category": "Wearables", "image_url": "https://images.unsplash.com/photo-1551816230-ef5deaed4a26?w=500&h=500&fit=crop"},
        {"name": "Samsung Galaxy Watch 7 Ultra", "description": "Premium smartwatch with Exynos W1000, dual-frequency GPS, and titanium build.", "price": 59999, "stock": 18, "category": "Wearables", "image_url": "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=500&h=500&fit=crop"},
        {"name": "Google Pixel Watch 3", "description": "AI-powered smartwatch with Fitbit integration, Actua display, and 36-hour battery.", "price": 39999, "stock": 30, "category": "Wearables", "image_url": "https://images.unsplash.com/photo-1508685096489-7a6e85aa0724?w=500&h=500&fit=crop"},
        {"name": "Garmin Fenix 8 Solar", "description": "Multi-sport GPS watch with solar charging, AMOLED display, and advanced training metrics.", "price": 99999, "stock": 12, "category": "Wearables", "image_url": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop"},
        {"name": "Apple Watch Series 10", "description": "Thinnest Apple Watch ever with S10 chip, sleep apnea detection, and jet black titanium.", "price": 46900, "stock": 40, "category": "Wearables", "image_url": "https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=500&h=500&fit=crop"},
        {"name": "Oura Ring Gen 4", "description": "Smart ring with blood oxygen sensing, sleep tracking, and up to 8 days battery life.", "price": 34900, "stock": 25, "category": "Wearables", "image_url": "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=500&h=500&fit=crop"},

        # Accessories (6)
        {"name": "Apple Magic Keyboard", "description": "Wireless keyboard with Touch ID, backlit keys, and USB-C charging for Mac.", "price": 19900, "stock": 35, "category": "Accessories", "image_url": "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&h=500&fit=crop"},
        {"name": "Logitech MX Master 3S", "description": "Advanced wireless mouse with 8K DPI sensor, MagSpeed scroll, and quiet clicks.", "price": 8999, "stock": 50, "category": "Accessories", "image_url": "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500&h=500&fit=crop"},
        {"name": "Samsung T9 Portable SSD 2TB", "description": "Ultra-fast portable SSD with 2,000 MB/s read speed and IP68 rating.", "price": 17999, "stock": 30, "category": "Accessories", "image_url": "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=500&h=500&fit=crop"},
        {"name": "Anker 737 Power Bank", "description": "140W portable charger with 24,000mAh capacity and smart digital display.", "price": 10999, "stock": 40, "category": "Accessories", "image_url": "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=500&h=500&fit=crop"},
        {"name": "Apple AirTag 4-Pack", "description": "Precision finding with Ultra Wideband and Find My network integration.", "price": 12900, "stock": 60, "category": "Accessories", "image_url": "https://images.unsplash.com/photo-1621330396173-e41b1cafd17f?w=500&h=500&fit=crop"},
        {"name": "CalDigit TS4 Thunderbolt Hub", "description": "18-port Thunderbolt 4 dock with 98W charging, 2.5GbE, and SD reader.", "price": 39999, "stock": 10, "category": "Accessories", "image_url": "https://images.unsplash.com/photo-1625842268584-8f3296236761?w=500&h=500&fit=crop"},
    ]

    products = []
    for p_data in products_data:
        product = Product(**p_data)
        db.add(product)
        products.append(product)
    db.flush()

    # --- 3 Sample Orders (INR) ---
    # Order 1: Delivered
    order1 = Order(
        customer_id=customer.id,
        status="delivered",
        total_amount=169800,
        idempotency_key=str(uuid.uuid4()),
        created_at=datetime.utcnow() - timedelta(days=7),
    )
    db.add(order1)
    db.flush()

    oi1 = OrderItem(order_id=order1.id, product_id=products[0].id, quantity=1, unit_price=144900)
    oi2 = OrderItem(order_id=order1.id, product_id=products[12].id, quantity=1, unit_price=24900)
    db.add_all([oi1, oi2])

    for s in ["created", "confirmed", "processing", "shipped", "delivered"]:
        h = OrderHistory(
            order_id=order1.id,
            status=s,
            changed_at=datetime.utcnow() - timedelta(days=7 - ["created", "confirmed", "processing", "shipped", "delivered"].index(s)),
            changed_by=admin.id,
        )
        db.add(h)

    # Order 2: Processing
    order2 = Order(
        customer_id=customer.id,
        status="processing",
        total_amount=399900,
        idempotency_key=str(uuid.uuid4()),
        created_at=datetime.utcnow() - timedelta(days=2),
    )
    db.add(order2)
    db.flush()

    oi3 = OrderItem(order_id=order2.id, product_id=products[6].id, quantity=1, unit_price=399900)
    db.add(oi3)

    for s in ["created", "confirmed", "processing"]:
        h = OrderHistory(
            order_id=order2.id,
            status=s,
            changed_at=datetime.utcnow() - timedelta(days=2 - ["created", "confirmed", "processing"].index(s)),
            changed_by=admin.id,
        )
        db.add(h)

    # Order 3: Created (new order)
    order3 = Order(
        customer_id=customer.id,
        status="created",
        total_amount=33899,
        idempotency_key=str(uuid.uuid4()),
        created_at=datetime.utcnow() - timedelta(hours=3),
    )
    db.add(order3)
    db.flush()

    oi4 = OrderItem(order_id=order3.id, product_id=products[25].id, quantity=1, unit_price=8999)
    oi5 = OrderItem(order_id=order3.id, product_id=products[12].id, quantity=1, unit_price=24900)
    db.add_all([oi4, oi5])

    h = OrderHistory(
        order_id=order3.id,
        status="created",
        changed_at=datetime.utcnow() - timedelta(hours=3),
        changed_by=customer.id,
    )
    db.add(h)

    db.commit()
    print("[OK] Database seeded successfully!")
    print("   Admin: admin@nagari.com / admin@123")
    print("   Customer: ww@bb.com / walterwhite123")
