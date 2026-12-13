const express = require('express');
const router = express.Router();
const { getallStudents, getStudent, postStudent, deleteStudent, updateStudent } = require('../controllers/student.controller');

router.post('/', postStudent);
router.get('/', getallStudents);
router.get('/:id', getStudent);
router.delete('/:id', deleteStudent);
router.put('/:id', updateStudent);

module.exports = router;