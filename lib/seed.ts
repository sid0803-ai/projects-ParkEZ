import { DEFAULT_CENTER } from "./config";
import { Parking, User } from "@/models";

/**
 * Demo data for local testing. Log in with these numbers (OTP 123456 in mock mode):
 *   owner: 9000000001    user: 9000000002
 * Runs only when the database has no listings yet.
 */
export async function seedDemoData() {
  if (await Parking.estimatedDocumentCount()) return;

  const owner = await User.findOneAndUpdate(
    { phone: "9000000001" },
    { $setOnInsert: { name: "Ravi Kumar", role: "owner", isVerified: true } },
    { upsert: true, returnDocument: "after" },
  );
  await User.updateOne(
    { phone: "9000000002" },
    { $setOnInsert: { name: "Asha Demo", role: "user", isVerified: true } },
    { upsert: true },
  );

  const { lat, lng } = DEFAULT_CENTER;
  const photo = (seed: string) => `https://picsum.photos/seed/${seed}/800/500`;
  const listings = [
    { title: "Covered car spot near 5th Block", dLat: 0.002, dLng: 0.001, types: ["car"], hr: 40, day: 300, slots: 2, open: null, img: "pz-garage" },
    { title: "Independent house driveway", dLat: -0.003, dLng: 0.004, types: ["car", "bike"], hr: 30, day: 200, slots: 1, open: ["07:00", "22:00"], img: "pz-driveway" },
    { title: "Apartment basement – bike bay", dLat: 0.005, dLng: -0.002, types: ["bike"], hr: 10, day: 60, slots: 6, open: null, img: "pz-basement" },
    { title: "Office lot (evenings & weekends)", dLat: -0.006, dLng: -0.005, types: ["car"], hr: 25, day: null, slots: 4, open: ["18:00", "23:30"], img: "pz-office" },
    { title: "Shaded spot near the metro", dLat: 0.009, dLng: 0.007, types: ["car", "bike"], hr: 50, day: 350, slots: 3, open: null, img: "pz-metro" },
    { title: "Gated compound parking", dLat: -0.011, dLng: 0.009, types: ["car"], hr: 35, day: 250, slots: 2, open: ["06:00", "23:00"], img: "pz-gated" },
  ];

  await Parking.insertMany(
    listings.map((l, i) => ({
      owner: owner._id,
      title: l.title,
      description: "Safe, well-lit spot. Please park only in the marked space and keep the gate closed.",
      address: `${i + 12}, ${["1st", "3rd", "5th", "7th", "8th", "6th"][i]} Cross, Pilot Locality`,
      location: { type: "Point", coordinates: [lng + l.dLng, lat + l.dLat] },
      vehicleTypes: l.types,
      pricePerHour: l.hr,
      pricePerDay: l.day,
      totalSlots: l.slots,
      availability: l.open
        ? { is24x7: false, openTime: l.open[0], closeTime: l.open[1], days: [0, 1, 2, 3, 4, 5, 6] }
        : { is24x7: true, openTime: "00:00", closeTime: "23:59", days: [0, 1, 2, 3, 4, 5, 6] },
      images: [photo(l.img), photo(`${l.img}-2`)],
    })),
  );
  console.info("[seed] demo data created (owner 9000000001, user 9000000002, OTP 123456)");
}
