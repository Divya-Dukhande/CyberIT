const express = require("express");
const cors = require("cors");
const adminRoutes = require("./routes/adminRoutes");
const clientRoutes = require("./routes/clientRoutes");
const jobRoutes = require("./routes/jobRoutes");
require("dotenv").config();

const db = require("./config/db");
const enquiryRoutes = require("./routes/enquiryRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/admin", adminRoutes);
app.use("/api/enquiries", enquiryRoutes);

app.use("/api/clients", clientRoutes);
app.use("/uploads", express.static("uploads"));
app.use("/api/jobs", jobRoutes);

app.get("/", (req, res) => {
    res.send("Cyber IT Backend Running");
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});
