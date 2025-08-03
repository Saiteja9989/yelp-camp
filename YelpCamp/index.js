const express = require("express");
const app = express();
const path = require("path");
const Campground = require("./models/campgrounds");
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const AsyncErrorWraper = require("./utils/AsyncErrorWraper");
const ExpressError = require("./utils/ExpressError");
const joi = require("joi");
const { campgroundValidateSchema } = require("./campgroundValidateSchema");

mongoose
  .connect("mongodb://localhost:27017/yelp-camp")
  .then((data) => {
    console.log("mongoDB connected ~");
  })
  .catch((e) => {
    console.log("error", e);
  });

app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));

const Validate = (req, res, next) => {
  const { error } = campgroundValidateSchema.validate(req.body);
  if (error) {
    throw new ExpressError(error.details[0].message, 400);
  } else {
    next();
  }
};

app.get("/", (req, res) => {
  res.send("Hello, welcome to YelpCamp~");
});

app.get(
  "/campgrounds",
  AsyncErrorWraper(async (req, res) => {
    let document = await Campground.find({});
    res.render("campgrounds/index", { campgrounds: document });
  })
);

app.get("/campgrounds/new", (req, res) => {
  res.render("campgrounds/new");
});

app.post(
  "/campgrounds",
  Validate,
  AsyncErrorWraper(async (req, res, next) => {
    const doc = new Campground(req.body.campground);
    await doc.save();
    res.redirect(`/campgrounds/${doc._id}`);
  })
);

app.get(
  "/campgrounds/:id",
  AsyncErrorWraper(async (req, res) => {
    const { id } = req.params;
    const campground = await Campground.findById(id);
    res.render("campgrounds/showPage", { campground });
  })
);

app.get(
  "/campgrounds/:id/edit",
  AsyncErrorWraper(async (req, res) => {
    const { id } = req.params;
    const campgrounds = await Campground.findById(id);
    res.render("campgrounds/edit", { campgrounds });
  })
);

app.put(
  "/campgrounds/:id",
  Validate,
  AsyncErrorWraper(async (req, res) => {
    const { id } = req.params;
    const doc = await Campground.findByIdAndUpdate(id, req.body.campground, {
      new: true,
    });
    res.redirect(`/campgrounds/${doc._id}`);
  })
);

app.delete(
  "/campgrounds/:id",
  AsyncErrorWraper(async (req, res) => {
    const { id } = req.params;
    await Campground.findByIdAndDelete(id);
    res.redirect(`/campgrounds`);
  })
);

app.all("*", (req, res, next) => {
  // throw new ExpressError("PAGE NOT FOUND", "404")
  next(new ExpressError("PAGE NOT FOUND", "404"));
});

app.use((err, req, res, next) => {
  const { statusCode = 500 } = err;
  if (!err.message) {
    err.message = "something went wrong";
  }
  res.status(statusCode).render("Error", { err });
});
app.listen(3000, () => {
  console.log("serving on port 3000");
});
