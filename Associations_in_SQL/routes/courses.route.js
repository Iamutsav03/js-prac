const express = require('express');
const router = express.Router();
const { getallCourses, getCourse, postCourse, updateCourse, deleteCourse } = require('../controllers/courses.controller');

router.post('/' , postCourse);
router.get( '/',getallCourses);
router.get('/:id', getCourse);
router.delete('/:id', deleteCourse);
router.put('/:id', updateCourse);

module.exports = router;