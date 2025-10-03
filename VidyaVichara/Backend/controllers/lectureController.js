import Lecture from "../models/lecture.js";
const Roles = {
  teacher: "teacher",
  student: "student",

};

export const getLecture = async (req, res) => {
  try {
    const { status } = req.query;
   // let filter = {};
    const lectures = await Lecture.find({}).sort({ createdAt: -1 });
    res.json(lectures);
  } catch (error) {
    res.status(500).json({ message: "Error fetching lectures" });
  }
};

// Create new lecture
export const createLecture = async (req, res) => {
  try {
    const { title } = req.body;
    const role = req.user.role;

    if (!title?.trim()) {
      return res.status(400).json({ message: "Title cannot be empty" });
    }
    if (role === Roles.student) {
      return res.status(403).json({ message: "Students cannot create lectures" });
    }

    const lecture = new Lecture({
      lecturerName: req.user.name || "Anonymous",
      title,
      startTime: Date.now(),
    });

    await lecture.save();
    req.io.emit("newLecture", lecture);

    res.status(201).json(lecture);
  } catch (error) {
    res.status(500).json({ message: "Error creating lecture" });
  }
};


// End a lecture
export const endLecture = async (req, res) => {
  try {
    const lectureId = req.params.id;
    const role = req.user.role;

    if (role === Roles.student) {
      return res.status(403).json({ message: "Students cannot end lectures" });
    }

    const updated = await Lecture.findByIdAndUpdate(
      lectureId,
      {
        $set: {
          endTime: Date.now(),
          isLive: "Completed",
        },
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Lecture not found" });
    }

    req.io.emit("updateLecture", updated);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error ending lecture" });
  }
};