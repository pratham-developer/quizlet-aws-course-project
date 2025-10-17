const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const quizRoutes = require('./routes/quizRoutes');
const authRoutes = require('./routes/authRoutes');
const scoreRoutes = require('./routes/scoreRoutes');

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.use('/', authRoutes);
app.use('/', quizRoutes);
app.use('/', scoreRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=> console.log(`Backend listening on ${PORT}`));
