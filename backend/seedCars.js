import pool from "./db.js";

const cars = [
  {
    name: "Toyota Vitz 2018",
    brand: "Toyota",
    model: "Vitz",
    year: 2018,
    price: 1800000,
    description: "Excellent condition Toyota Vitz, heavily popular in Addis Ababa. Great fuel economy. Perfect for ride-hailing or personal use.",
    image_url: "https://images.unsplash.com/photo-1590362891991-f776e747a588?auto=format&fit=crop&q=80&w=600",
    type: "Hatchback",
    condition: "Used",
    transmission: "Automatic",
    fuel_type: "Petrol",
    body_type: "Hatchback",
    location: "Addis Ababa"
  },
  {
    name: "Hyundai Tucson 2021",
    brand: "Hyundai",
    model: "Tucson",
    year: 2021,
    price: 5500000,
    description: "Slightly used Hyundai Tucson with panoramic sunroof. Dealer maintained. Excellent family SUV for city and out of town driving.",
    image_url: "https://images.unsplash.com/photo-1633501068800-410a563fc1dc?auto=format&fit=crop&q=80&w=600",
    type: "SUV",
    condition: "Like New",
    transmission: "Automatic",
    fuel_type: "Petrol",
    body_type: "SUV",
    location: "Bole, Addis Ababa"
  },
  {
    name: "Toyota Corolla Executive",
    brand: "Toyota",
    model: "Corolla",
    year: 2020,
    price: 3200000,
    description: "Toyota Corolla 2020 model. Very clean interior, original paint. Low mileage. Bank loan arranged.",
    image_url: "https://images.unsplash.com/photo-1629897031264-a6217424cc40?auto=format&fit=crop&q=80&w=600",
    type: "Sedan",
    condition: "Used",
    transmission: "Automatic",
    fuel_type: "Petrol",
    body_type: "Sedan",
    location: "Hawassa"
  },
  {
    name: "Suzuki Dzire 2022",
    brand: "Suzuki",
    model: "Dzire",
    year: 2022,
    price: 2100000,
    description: "Brand new zero mileage Suzuki Dzire. Highly demanded car in the Ethiopian market. Excellent resale value.",
    image_url: "https://images.unsplash.com/photo-1605816988019-216e917d2a58?auto=format&fit=crop&q=80&w=600",
    type: "Sedan",
    condition: "New",
    transmission: "Manual",
    fuel_type: "Petrol",
    body_type: "Sedan",
    location: "Addis Ababa"
  },
  {
    name: "Toyota Land Cruiser V8",
    brand: "Toyota",
    model: "Land Cruiser",
    year: 2016,
    price: 12000000,
    description: "Immaculate condition Land Cruiser V8. Full option, leather seats. Duty paid.",
    image_url: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=600",
    type: "SUV",
    condition: "Used",
    transmission: "Automatic",
    fuel_type: "Diesel",
    body_type: "SUV",
    location: "Addis Ababa"
  },
  {
    name: "Hyundai Elantra 2019",
    brand: "Hyundai",
    model: "Elantra",
    year: 2019,
    price: 2800000,
    description: "Beautiful silver Elantra. Very clean, no accidents. Contact for inspection.",
    image_url: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=600",
    type: "Sedan",
    condition: "Used",
    transmission: "Automatic",
    fuel_type: "Petrol",
    body_type: "Sedan",
    location: "Adama"
  },
  {
    name: "Volkswagen ID.4 Electric",
    brand: "Volkswagen",
    model: "ID.4",
    year: 2023,
    price: 4200000,
    description: "Duty free electric car (EV). Tax exempted. Very cheap to run in Addis. Fast charger included.",
    image_url: "https://images.unsplash.com/photo-1619767886558-efdc259cde1a?auto=format&fit=crop&q=80&w=600",
    type: "SUV",
    condition: "New",
    transmission: "Automatic",
    fuel_type: "Electric",
    body_type: "SUV",
    location: "Addis Ababa"
  },
  {
    name: "Toyota RAV4 2017",
    brand: "Toyota",
    model: "RAV4",
    year: 2017,
    price: 4500000,
    description: "Well maintained RAV4. One owner. Excellent condition.",
    image_url: "https://images.unsplash.com/photo-1581540222194-0def2dda95b8?auto=format&fit=crop&q=80&w=600",
    type: "SUV",
    condition: "Used",
    transmission: "Automatic",
    fuel_type: "Petrol",
    body_type: "SUV",
    location: "Addis Ababa"
  },
  {
    name: "Kia Sportage 2021",
    brand: "Kia",
    model: "Sportage",
    year: 2021,
    price: 5200000,
    description: "Sportage GT Line. Leather seats, touch screen. Perfect for city driving.",
    image_url: "https://images.unsplash.com/photo-1606016159991-efaefc6d3d66?auto=format&fit=crop&q=80&w=600",
    type: "SUV",
    condition: "Used",
    transmission: "Automatic",
    fuel_type: "Petrol",
    body_type: "SUV",
    location: "Addis Ababa"
  },
  {
    name: "Ford Ranger Wildtrak",
    brand: "Ford",
    model: "Ranger",
    year: 2020,
    price: 4800000,
    description: "Heavy duty double cab pickup. Perfect for construction sites and offroading.",
    image_url: "https://images.unsplash.com/photo-1559404287-c83173d1fdb8?auto=format&fit=crop&q=80&w=600",
    type: "Pickup",
    condition: "Used",
    transmission: "Manual",
    fuel_type: "Diesel",
    body_type: "Pickup",
    location: "Dire Dawa"
  },
  {
    name: "Toyota Yaris 2015",
    brand: "Toyota",
    model: "Yaris",
    year: 2015,
    price: 1500000,
    description: "Compact and reliable Yaris. Excellent condition. Price is slightly negotiable.",
    image_url: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&q=80&w=600",
    type: "Hatchback",
    condition: "Used",
    transmission: "Automatic",
    fuel_type: "Petrol",
    body_type: "Hatchback",
    location: "Addis Ababa"
  },
  {
    name: "Chevrolet Spark 2019",
    brand: "Chevrolet",
    model: "Spark",
    year: 2019,
    price: 1350000,
    description: "Economical city car. Perfect condition.",
    image_url: "https://images.unsplash.com/photo-1616423640778-28d1b53229bd?auto=format&fit=crop&q=80&w=600",
    type: "Hatchback",
    condition: "Used",
    transmission: "Manual",
    fuel_type: "Petrol",
    body_type: "Hatchback",
    location: "Addis Ababa"
  },
  {
    name: "Nissan Patrol Y61",
    brand: "Nissan",
    model: "Patrol",
    year: 2010,
    price: 3500000,
    description: "Legendary off-road capability. Strong engine. Ideal for NGO or heavy duty use.",
    image_url: "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&q=80&w=600",
    type: "SUV",
    condition: "Used",
    transmission: "Manual",
    fuel_type: "Diesel",
    body_type: "SUV",
    location: "Bahir Dar"
  },
  {
    name: "Toyota Hilux Revo",
    brand: "Toyota",
    model: "Hilux",
    year: 2021,
    price: 6500000,
    description: "Almost new Hilux double cab. 4x4. Company maintained.",
    image_url: "https://images.unsplash.com/photo-1605335193910-c081702580fb?auto=format&fit=crop&q=80&w=600",
    type: "Pickup",
    condition: "Like New",
    transmission: "Manual",
    fuel_type: "Diesel",
    body_type: "Pickup",
    location: "Addis Ababa"
  },
  {
    name: "Mitsubishi L200",
    brand: "Mitsubishi",
    model: "L200",
    year: 2018,
    price: 3800000,
    description: "Reliable workhorse pickup. Good condition. Single cab.",
    image_url: "https://images.unsplash.com/photo-1555562723-64ecfdf49a56?auto=format&fit=crop&q=80&w=600",
    type: "Pickup",
    condition: "Used",
    transmission: "Manual",
    fuel_type: "Diesel",
    body_type: "Pickup",
    location: "Mekelle"
  }
];

async function seed() {
  try {
    const sellerRes = await pool.query("SELECT id FROM users WHERE email = 'seller@zemencars.com'");
    if (sellerRes.rows.length === 0) {
      console.log("No seller found. Please run dbInit.js first.");
      process.exit(1);
    }
    
    const sellerId = sellerRes.rows[0].id;
    console.log(`Seeding cars for seller ID: ${sellerId}...`);

    for (const car of cars) {
      await pool.query(
        `INSERT INTO cars 
         (name, brand, model, year, price, description, image_url, type, condition, transmission, fuel_type, body_type, location, seller_id, is_approved, is_featured, is_sold) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, false, false, false)`,
        [
          car.name, car.brand, car.model, car.year, car.price, car.description, car.image_url, car.type, 
          car.condition, car.transmission, car.fuel_type, car.body_type, car.location, sellerId
        ]
      );
    }
    
    console.log("? Successfully seeded 15 car listings. They are awaiting admin approval.");
  } catch (error) {
    console.error("? Error seeding cars:", error);
  } finally {
    pool.end();
  }
}

seed();
