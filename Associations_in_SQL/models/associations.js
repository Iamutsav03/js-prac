
const studentDB = require("./student.model");
const courseDB = require("./courses.model");
const identityDB = require("./identity.model");
const departmentDB = require("./department.model");

studentDB.hasOne(identityDB, {
    foreignKey: "studentId"
});

identityDB.belongsTo(studentDB, {
    foreignKey: "studentId"
});


departmentDB.hasMany(studentDB, {
    foreignKey: "departmentId"
});

studentDB.belongsTo(departmentDB, {
    foreignKey: "departmentId"
});


studentDB.belongsToMany(courseDB, {
    through: "Student_Courses",
    foreignKey: "studentId",
    otherKey: "courseId"
});

courseDB.belongsToMany(studentDB, {
    through: "Student_Courses",
    foreignKey: "courseId",
    otherKey: "studentId"
});

module.exports = {
    studentDB,
    courseDB,
    identityDB,
    departmentDB
};
