const { faker } = require('@faker-js/faker');
const mysql = require('mysql2');
const express = require("express");
const app = express();
let port = 8080;
const path = require("path");
const methodeOverride = require("method-override");

app.use(methodeOverride("_method"));
app.use(express.urlencoded({extended: true}));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "/views"));

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    database: 'delta_app',
    password: "Nabamit@2002",
});

// Test DB connection
connection.connect((err) => {
    if (err) {
        console.error("Database connection failed:", err);
        process.exit(1);
    } else {
        console.log("Connected to MySQL database");
    }
});

app.get('/', (req,res) =>{
let q = `SELECT count(*) FROM user`;
try{
    connection.query(q, (err,result) =>{
    if(err) throw err;
        let count = (result[0] ["count(*)"]);
        res.render("home.ejs", {count });
        });
    } catch{
        console.log(err);
        res.send("some error in DB");
    }
});

app.get('/user', (req,res) =>{
    let q = `SELECT * FROM user`;
    try{
    connection.query(q, (err,result) =>{
    if(err) throw err;
        res.render("showuser.ejs", {user : result });
        });
    } catch{
        console.log(err);
        res.send("some error in DB");
    }
});
//Edit Route
app.get("/user/:id/edit", (req,res) =>{
    let {id} = req.params;
    let q = `SELECT * FROM user WHERE id ='${id}'`;
    
    try{
    connection.query(q, (err,result) =>{
    if(err) throw err;
        let user = result[0];
        res.render("edit.ejs",{user});
        });
    } catch{
        console.log(err);
        res.send("some error in DB");
    }
});
//Updaate route
app.patch("/user/:id", (req,res) => {
       let {id} = req.params;
    let {password: formPass, username: newUser} = req.body;
    let q = `SELECT * FROM user WHERE id ='${id}'`;
    
    try{
    connection.query(q, (err,result) =>{
    if(err) throw err;
        let user = result[0];
        if(formPass != user.password){
            res.send("WRONG PASSWORD");
        }else{
            let q2 = `UPDATE user SET username='${newUser}' WHERE id='${id}'`;
            connection.query(q2, (err,result) => {
                if(err) throw err;
                res.redirect("/user");
            });
        }
        
        });
    } catch{
        console.log(err);
        res.send("some error in DB");
    }
});
//INSERT VALUE
// Route: Show form
app.get("/newuser", (req, res) => {
  res.render("add");
});
app.post("/newuser", (req, res) => {
    const { id, username, email, password } = req.body;
    // SQL Query with placeholders
    let q = `INSERT INTO user (id, username, email, password) VALUES (?, ?, ?, ?)`;
    connection.query(q, [id, username, email, password], (err, result) => {
        if (err) {
            console.error("DB Error:", err);
            return res.send("Some error in DB");
        }
        console.log("✅ User added:", result);
        // After adding, redirect to users list
        res.redirect("/user");
    });
});
// Show delete confirmation page
app.get("/delete/:id", (req, res) => {
    const userId = req.params.id;
    const sql = "SELECT * FROM user WHERE id = ?";
    connection.query(sql, [userId], (err, results) => {
        if (err) {
            console.error("DB Error:", err);
            return res.send("Error fetching user");
        }

        if (results.length === 0) {
            return res.send("User not found");
        }

        res.render("delete.ejs", { user: results[0] });
    });
});
// DELETE user by ID only if password matches
app.post("/delete/:id", (req, res) => {
    const userId = req.params.id;
    const { password } = req.body;

    // First check if password matches
    const checkSql = "SELECT * FROM user WHERE id = ? AND password = ?";
    connection.query(checkSql, [userId, password], (err, results) => {
        if (err) {
            console.error("DB Error:", err);
            return res.send("Error checking password");
        }
        if (results.length === 0) {
            // Wrong password
            return res.send("❌ Incorrect password. User not deleted.");
        }
        // If password matches, delete user
        const deleteSql = "DELETE FROM user WHERE id = ?";
        connection.query(deleteSql, [userId], (err, result) => {
            if (err) {
                console.error("DB Error:", err);
                return res.send("Error deleting user");
            }
            console.log("✅ User deleted:", result);
            res.redirect("/user");
        });
    });
});

app.listen(port, () => {
    console.log(`Server is listening on http://localhost:${port}`);
});
