require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 5000;

//jwt : 123456789
const JWT_SECRET = process.env.JWT_SECRET ;


app.use(cors());
app.use(express.json());

// mongo : mongodb+srv://satriaadmin:uZbMTkgaqyUjMPTI@cluster0.xcvpl6s.mongodb.net/?appName=Cluster0
const mongoURI = process.env.MONGO_URI;
mongoose.connect(mongoURI)
  .then(() => console.log('Koneksi ke MongoDB berhasil.'))
  .catch(err => console.error('Gagal terhubung ke MongoDB:', err));


const CourseSchema = new mongoose.Schema({
  subject: { type: String, required: true },
  title: { type: String, required: true },
  duration: { type: String, required: true },
  youtubeUrl: { type: String, required: true },
});

const Course = mongoose.model('Course', CourseSchema);


const UserSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  schoolOrigin: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },

  completedCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }]
});
const User = mongoose.model('User', UserSchema);


const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: "Akses Ditolak: Token autentikasi diperlukan" });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: "Akses Ditolak: Token tidak valid atau kadaluwarsa" });
    }
    req.user = user;
    next();
  });
};




app.post('/api/auth/register', async (req, res) => {
  try {
    const { fullName, schoolOrigin, email, password } = req.body;

    if (!fullName || !schoolOrigin || !email || !password) {
      return res.status(400).json({ message: "Mohon lengkapi semua data pendaftaran" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email sudah terdaftar" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const newUser = new User({
      fullName,
      schoolOrigin,
      email,
      password: hashedPassword,
      completedCourses: [] 
    });

    await newUser.save();

    res.status(201).json({ message: "Pendaftaran akun berhasil, silakan login" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Terjadi kesalahan internal server saat pendaftaran" });
  }
});
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Email atau kata sandi tidak sesuai" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Email atau kata sandi tidak sesuai" });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email }, 
      JWT_SECRET, 
      { expiresIn: '24h' }
    );

    res.json({
      message: "Login berhasil.",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        schoolOrigin: user.schoolOrigin
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Terjadi kesalahan saat login" });
  }
});



app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: "Pengguna tidak ditemukan" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Gagal memuat profil pengguna" });
  }
});


app.get('/api/courses', authenticateToken, async (req, res) => {
  try {
    const { subject } = req.query;
    let filter = {};
    
    if (subject) {
      filter = { subject: subject };
    }

    const courses = await Course.find(filter);

    const currentUser = await User.findById(req.user.id);

  

    const responseData = courses.map(course => {
      return {

        _id: course._id,
        subject: course.subject,
        title: course.title,
        duration: course.duration,
        youtubeUrl: course.youtubeUrl,

        isCompleted: currentUser.completedCourses.includes(course._id)
      };
    });

    res.json({
      message: "Data pelajaran berhasil dimuat",
      data: responseData
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal memuat data" });
  }
});


app.post('/api/courses/:id/complete', authenticateToken, async (req, res) => {
  try {
    const courseId = req.params.id;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Pelajaran tidak ditemukan" });
    }


    await User.findByIdAndUpdate(req.user.id, {
      $addToSet: { completedCourses: courseId } 
    });

    res.json({ 
      success: true,
      message: "Status pelajaran diperbarui",
      courseId: courseId
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal memperbarui status pelajaran" });
  }
});

app.listen(PORT, () => {
  console.log(`Server berjalan pada port ${PORT}`);
});