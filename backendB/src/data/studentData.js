// Seed records for the student directory demo. The app's pass requests remain
// stored in PostgreSQL; these directory records are in-memory sample data.
export const students = [
  { id: 1, student_id: "HS-1021", name: "Aarav Sharma", email: "aarav.sharma@email.com", room: "204", block: "A", course: "BSc CSIT", year: "3rd Year", guardian: "Ramesh Sharma", guardian_phone: "+977 98•••••101", status: "Out on Outing" },
  { id: 2, student_id: "HS-1034", name: "Sneha Rijal", email: "sneha.rijal@email.com", room: "112", block: "B", course: "BBA", year: "2nd Year", guardian: "Hari Rijal", guardian_phone: "+977 98•••••234", status: "On Leave" },
  { id: 3, student_id: "HS-1012", name: "Rohan Karki", email: "rohan.karki@email.com", room: "207", block: "A", course: "BE Civil", year: "4th Year", guardian: "Sita Karki", guardian_phone: "+977 98•••••587", status: "In Hostel" },
  { id: 4, student_id: "HS-1047", name: "Priya Gautam", email: "priya.gautam@email.com", room: "318", block: "C", course: "BSc Nursing", year: "1st Year", guardian: "Gopal Gautam", guardian_phone: "+977 98•••••890", status: "In Hostel" },
  { id: 5, student_id: "HS-1055", name: "Sujan Bhandari", email: "sujan.bhandari@email.com", room: "121", block: "B", course: "BIT", year: "2nd Year", guardian: "Maya Bhandari", guardian_phone: "+977 98•••••345", status: "In Hostel" },
  { id: 6, student_id: "HS-1063", name: "Anisha Thapa", email: "anisha.thapa@email.com", room: "305", block: "C", course: "BBS", year: "3rd Year", guardian: "Dil Thapa", guardian_phone: "+977 98•••••678", status: "On Leave" },
  { id: 7, student_id: "HS-1008", name: "Bikash Shrestha", email: "bikash.shrestha@email.com", room: "210", block: "A", course: "BE Computer", year: "4th Year", guardian: "Kamal Shrestha", guardian_phone: "+977 98•••••912", status: "Out on Outing" },
  { id: 8, student_id: "HS-1072", name: "Kritika Basnet", email: "kritika.basnet@email.com", room: "126", block: "B", course: "BSc CSIT", year: "1st Year", guardian: "Laxmi Basnet", guardian_phone: "+977 98•••••456", status: "In Hostel" },
  { id: 9, student_id: "HS-1080", name: "Nirjala Rai", email: "nirjala.rai@email.com", room: "219", block: "A", course: "BSc CSIT", year: "2nd Year", guardian: "Kiran Rai", guardian_phone: "+977 98•••••567", status: "In Hostel" },
  { id: 10, student_id: "HS-1086", name: "Norman Gurung", email: "norman.gurung@email.com", room: "131", block: "B", course: "BSc", year: "2nd Year", guardian: "Bina Gurung", guardian_phone: "+977 98•••••345", status: "In Hostel" },
  { id: 11, student_id: "HS-1091", name: "Samir Adhikari", email: "samir.adhikari@email.com", room: "311", block: "C", course: "BSc", year: "3rd Year", guardian: "Rita Adhikari", guardian_phone: "+977 98•••••678", status: "In Hostel" },
  { id: 12, student_id: "HS-1096", name: "Nikesh Lama", email: "nikesh.lama@email.com", room: "223", block: "A", course: "BIT", year: "1st Year", guardian: "Pema Lama", guardian_phone: "+977 98•••••901", status: "In Hostel" },
  { id: 13, student_id: "HS-1102", name: "Asha KC", email: "asha.kc@email.com", room: "117", block: "B", course: "BBA", year: "1st Year", guardian: "Bishnu KC", guardian_phone: "+977 98•••••219", status: "In Hostel" },
  { id: 14, student_id: "HS-1108", name: "Prabin Joshi", email: "prabin.joshi@email.com", room: "320", block: "C", course: "BE Civil", year: "2nd Year", guardian: "Suresh Joshi", guardian_phone: "+977 98•••••410", status: "In Hostel" },
  { id: 15, student_id: "HS-1114", name: "Mina Tamang", email: "mina.tamang@email.com", room: "128", block: "B", course: "BSc Nursing", year: "2nd Year", guardian: "Nima Tamang", guardian_phone: "+977 98•••••527", status: "In Hostel" },
  { id: 16, student_id: "HS-1120", name: "Kiran Poudel", email: "kiran.poudel@email.com", room: "212", block: "A", course: "BBS", year: "4th Year", guardian: "Bishal Poudel", guardian_phone: "+977 98•••••632", status: "In Hostel" },
];
let nxtId = Math.max(...students.map(({ id }) => id)) + 1;

export function generateId() { return nxtId++; }
