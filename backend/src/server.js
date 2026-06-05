const http = require('http');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const app = require('./app');
const { sequelize, Chat, User } = require('./models');

const PORT = process.env.PORT || 5000;

// Buat HTTP server dari Express app
const server = http.createServer(app);

// Setup Socket.io
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST'],
  },
});

// Track user online: { userId: socketId }
const onlineUsers = new Map();

// Middleware autentikasi Socket.io
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error('Token tidak ditemukan'));

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = decoded;
    next();
  } catch {
    next(new Error('Token tidak valid'));
  }
});

io.on('connection', (socket) => {
  const user = socket.user;
  console.log(`✅ Socket terhubung: ${user.nama || user.email} (${user.role})`);

  // Simpan user online
  onlineUsers.set(user.id, socket.id);

  // Broadcast daftar user online ke semua admin
  io.emit('online_users', Array.from(onlineUsers.keys()));

  // User bergabung ke room sendiri
  const userRoom = `user_${user.id}`;
  socket.join(userRoom);

  // Admin bergabung ke semua room yang ada
  if (user.role === 'admin' || user.role === 'super_admin') {
    socket.join('admin_room');
  }

  // Event: kirim pesan
  socket.on('kirim_pesan', async (data) => {
    try {
      const { room_id, pesan } = data;
      if (!pesan?.trim() || !room_id) return;

      // Validasi akses room
      if (user.role === 'user' && room_id !== userRoom) return;

      const chat = await Chat.create({
        room_id,
        sender_id: user.id,
        pesan: pesan.trim(),
      });

      const chatWithUser = await Chat.findByPk(chat.id, {
        include: [{ model: User, as: 'pengirim', attributes: ['id', 'nama', 'role'] }],
      });

      const payload = chatWithUser.toJSON();

      // Kirim ke room user
      io.to(room_id).emit('pesan_baru', payload);

      // Kirim juga ke semua admin yang online
      io.to('admin_room').emit('pesan_baru', payload);

      // Notifikasi ke admin jika pengirim adalah user
      if (user.role === 'user') {
        io.to('admin_room').emit('notif_pesan', {
          room_id,
          dari: user.nama || user.email,
          pesan: pesan.trim().slice(0, 50),
        });
      }
    } catch (err) {
      console.error('Socket kirim_pesan error:', err);
    }
  });

  // Event: admin buka room tertentu
  socket.on('join_room', (room_id) => {
    if (user.role === 'admin' || user.role === 'super_admin') {
      socket.join(room_id);
    }
  });

  // Event: tandai pesan sudah dibaca
  socket.on('baca_pesan', async (room_id) => {
    try {
      await Chat.update(
        { is_read: true },
        { where: { room_id, is_read: false, sender_id: { [Op.ne]: user.id } } }
      );
      io.to(room_id).emit('pesan_dibaca', { room_id });
    } catch (err) {
      console.error('Socket baca_pesan error:', err);
    }
  });

  socket.on('disconnect', () => {
    onlineUsers.delete(user.id);
    io.emit('online_users', Array.from(onlineUsers.keys()));
    console.log(`❌ Socket terputus: ${user.nama || user.email}`);
  });
});

// Export io agar bisa dipakai di controller jika perlu
app.set('io', io);

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Koneksi database berhasil.');

    // Sync semua model — force:false agar data tidak hilang
    // alter:true update kolom yang berubah
    try {
      await sequelize.sync({ alter: true });
      console.log('✅ Model tersinkronisasi.');
    } catch (syncErr) {
      // Jika alter gagal (misal constraint conflict), coba tanpa alter
      console.warn('⚠️  sync alter gagal, mencoba sync biasa:', syncErr.message);
      await sequelize.sync({ force: false });
      console.log('✅ Model tersinkronisasi (tanpa alter).');
    }

    server.listen(PORT, () => {
      console.log(`\n🚀 Server berjalan di http://localhost:${PORT}`);
      console.log(`🔌 Socket.io aktif`);
      console.log(`📋 Environment: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    console.error('❌ Gagal menjalankan server:', error.message);
    process.exit(1);
  }
};

startServer();
