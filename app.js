// import bcrypt from 'bcrypt';

// const run = async () => {
//    const hash = await bcrypt.hash('suhasuha', 10);
//   console.log(`hash:${hash}`);
//   return hash;

// }
// console.log(run());

console.log('ENV CHECK:', {
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID ? 'LOADED' : 'MISSING',
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET ? 'LOADED' : 'MISSING',
  PORT: process.env.PORT
});
import express from 'express';
import path from 'path';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import flash from 'connect-flash';
import passport from 'passport';
import { fileURLToPath } from 'url';
import  methodOverride  from  'method-override';



import './config/passport.js'; 



const app = express();
app.use(methodOverride('_method'));
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import addressRoutes from './routes/addressRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import adminProductRoutes from './routes/adminProductRoutes.js';


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(cookieParser());
import expressLayouts from 'express-ejs-layouts';

app.use(expressLayouts);
app.set('layout', false); 




app.use(
  session({
    secret: 'secretkey',
    resave: false,
    saveUninitialized: false
  })
);


app.use(passport.initialize());
app.use(flash());

// Flash globals
app.use((req, res, next) => {
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  next();
});

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use((req, res, next) => {
  res.locals.user = null;
  next();
});

app.get('/', (req, res) => {
  res.render('user/home',{layout:'layouts/userLayout'});
});

// Routes
app.use('/', userRoutes);
app.use('/', addressRoutes);
app.use('/auth', authRoutes);
app.use('/admin', adminRoutes);

export default app;
