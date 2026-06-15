const UserActivity = require("../models/UserActivity");

exports.createActivity = async (req, res) => {
  try {
    console.log("ACTIVITY API HIT:", req.body);

    const activity = await UserActivity.create(req.body);

    res.status(201).json(activity);
  } catch (error) {
    console.log("ERROR:", error.message);

    res.status(500).json({ message: error.message });
  }
};

exports.getActivities = async (req, res) => {
  try {
    const data = await UserActivity.find();
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};