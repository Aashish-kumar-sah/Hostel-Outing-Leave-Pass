import { students, generateId } from "../data/studentData.js";

export function getStudents(req,res){
    const {course} = req.query;

    if(course){
        const filtered = students.filter(
            (s) => s.course.toLowerCase() === course.toLowerCase()
        );
        return res.json(filtered);
    }
    res.json(students);
};

export function getStudentsById(req,res){
    const id = Number(req.params.id);
    const student = students.find(
        (s)=> s.id === id
    );
    if(!student){
        return res.status(404).json({message:"Not found"});
    };
    res.json(student);
}; 

export function createStudent(req, res) {
  const { name, course } = req.body;
  if (!name || !course) {
    return res.status(400).json({ message: "Name and course are required" });
  }
  const id = generateId();
  const newStudent = {
    id,
    student_id: req.body.student_id || `HS-${String(1000 + id)}`,
    name: name.trim(),
    email: req.body.email || "",
    course: course.trim(),
    year: req.body.year || "",
    room: req.body.room || "",
    block: req.body.block || "",
    guardian: req.body.guardian || "",
    guardian_phone: req.body.guardian_phone || "",
    status: req.body.status || "In Hostel",
  };
  students.push(newStudent);
  res.status(201).json(newStudent);
}

export function updateStudent(req,res) {
  const id = Number(req.params.id);
  const { name, course } = req.body;

  const student = students.find((s) => s.id === id);

  if (!student) {
    return res.status(404).json({ message: "Not found" });
  }

  if (!name || !course) {
    return res.status(400).json({ message: "invalid entriers" });
  }

  Object.assign(student, {
    student_id: req.body.student_id ?? student.student_id,
    name: name.trim(),
    email: req.body.email ?? student.email,
    course: course.trim(),
    year: req.body.year ?? student.year,
    room: req.body.room ?? student.room,
    block: req.body.block ?? student.block,
    guardian: req.body.guardian ?? student.guardian,
    guardian_phone: req.body.guardian_phone ?? student.guardian_phone,
    status: req.body.status ?? student.status,
  });

  res.json(student);
}

export function deleteStudents(req,res) {
  const id = Number(req.params.id);
  const index = students.findIndex((s) => s.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Student not found" });
  }
  const removed = students.splice(index, 1)[0];
  res.json({ message: "Student deleted", student: removed });
}
