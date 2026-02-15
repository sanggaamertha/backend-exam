require('dotenv').config();
const mongoose = require('mongoose');

const mongoURI = process.env.MONGO_URI; 

const CourseSchema = new mongoose.Schema({
  subject: String,
  title: String,
  duration: String,
  youtubeUrl: String,
});
const Course = mongoose.model('Course', CourseSchema);

const sampleData = [
  // Matematika
  { subject: "Matematika", title: "Integral Tentu dan Luas Daerah", duration: "15:30", youtubeUrl: "https://youtu.be/mkpKs8bsp0I?si=U2Skj-PPkDETxxg5" },
  { subject: "Matematika", title: "Limit Fungsi Aljabar", duration: "11:20", youtubeUrl: "https://youtu.be/zE8m4xNizDY?si=h2h1WBQcag1AppK2" },
  // Fisika
  { subject: "Fisika", title: "Hukum Newton (Dinamika)", duration: "20:00", youtubeUrl: "https://youtu.be/RKQ4LDHV6KM?si=H7sD6ZqZjBP8KOqE" },
  { subject: "Fisika", title: "Fluida Statis & Dinamis", duration: "18:00", youtubeUrl: "https://youtu.be/G-r-LCJKpz0?si=YmTJLvdcAQhrPyhL" },
  // Bahasa Indonesia
  { subject: "Bahasa Indonesia", title: "Teks Editorial & Opini", duration: "12:45", youtubeUrl: "https://youtu.be/KzzkzUNnhDE?si=Bc6X2Eh44BcpmKb8" },
  { subject: "Bahasa Indonesia", title: "Kaidah Kebahasaan Novel", duration: "14:20", youtubeUrl: "https://youtu.be/G2kOE05NMG4?si=i6xJX81JBFlSsepg" },
  // Kimia
  { subject: "Kimia", title: "Stoikiometri Dasar", duration: "14:10", youtubeUrl: "https://youtu.be/TU2HplKBejo?si=9AT_8BHQAD43EW_i" },
];

const seedData = async () => {
  try {
    await mongoose.connect(mongoURI);
    console.log('Terhubung ke MongoDB untuk seeding courses...');

  
    await Course.deleteMany({});
    console.log('Data course lama telah dibersihkan.');
    await Course.insertMany(sampleData);
    console.log('Data course baru berhasil ditambahkan.');

  } catch (err) {
    console.error('Gagal melakukan seeding:', err);
  } finally {
    mongoose.connection.close();
    console.log('Koneksi database ditutup.');
  }
};

seedData();