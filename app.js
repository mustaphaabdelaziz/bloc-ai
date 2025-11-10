const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const passport = require("./config/passport");
const connectDB = require("./database/connection");
const session = require("./config/session");
const flash = require("connect-flash");
const setLocals = require("./middlewares/setLocals");
const { formatDZCurrency, formatPrice, formatHourlyRate, formatPercentageRate, formatCost } = require("./utils/currencyFormatter");
const authRoutes = require("./routes/auth.routes");
const expressLayouts = require('express-ejs-layouts');
const methodOverride = require('method-override');
const dashboardRoutes = require("./routes/dashboard.routes")
const surgeonRoutes = require('./routes/surgeons.routes');
const specialtyRoutes = require('./routes/specialties.routes');

const patientRoutes = require('./routes/patients.routes');
const medicalStaffRoutes = require('./routes/medicalStaff.routes');
const categoryMaterielRoutes = require('./routes/category.routes');
const materialRoutes = require('./routes/material.routes');
const prestationRoutes = require('./routes/prestation.routes');
const OperatingRoomRoutes = require('./routes/operatingroom.routes');
const surgeryRoutes = require('./routes/surgery.routes');
const functionsRoutes = require('./routes/functions.routes');
const reportsRoutes = require('./routes/reports.routes');
const usersRoutes = require('./routes/users.routes');
const profileRoutes = require('./routes/profile.routes');
const settingsRoutes = require('./routes/settings.routes');
const paymentRoutes = require('./routes/payment.routes');
const financialCalculationRoutes = require('./routes/financialCalculation.routes');


const app = express();
connectDB();
app.use(expressLayouts); // enables layout system
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.set('layout', 'layouts/layout'); // default layout

// Add global EJS helper functions for currency formatting
app.locals.formatDZCurrency = formatDZCurrency;
app.locals.formatPrice = formatPrice;
app.locals.formatHourlyRate = formatHourlyRate;
app.locals.formatPercentageRate = formatPercentageRate;
app.locals.formatCost = formatCost;
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));  // Allow PUT/DELETE via POST with _method parameter
app.use(express.static(path.join(__dirname, "public")));

app.use(session);
app.use(passport.initialize());
app.use(passport.session());
app.use(flash());
app.use(setLocals);


// Routes
app.use("/dashboard", dashboardRoutes);
app.use('/surgeons', surgeonRoutes);
app.use('/specialties', specialtyRoutes);
app.use('/patients', patientRoutes);
app.use('/medicalstaff', medicalStaffRoutes);
app.use('/categories', categoryMaterielRoutes);
app.use('/materials', materialRoutes);
app.use('/prestations', prestationRoutes);
app.use('/rooms', OperatingRoomRoutes);
app.use('/surgeries', surgeryRoutes);
app.use('/functions', functionsRoutes);
app.use('/reports', reportsRoutes);
app.use('/users', usersRoutes);
app.use('/profile', profileRoutes);
app.use('/settings', settingsRoutes);
app.use('/payments', paymentRoutes);

app.use("/", authRoutes); // Auth pages: login, register, logout
// app.use("/surgeons", surgeonRoutes); ...etc

app.get("/", (req, res) => {
    res.redirect('/dashboard'); // Redirect to dashboard route
});

const PORT = process.env.PORT || 3000;

// Only start server after ensuring DB connection
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log("Server running on port", PORT);
  });
}).catch(err => {
  console.error("Failed to connect to database. Server not started.", err);
  process.exit(1);
});
