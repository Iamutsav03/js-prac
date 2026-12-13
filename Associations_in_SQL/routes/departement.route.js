const express = require('express');
const router = express.Router();
const { getallDepartments, getDepartment, postDepartment, deleteDepartment, updateDepartment } = require('../controllers/department.controller');

router.post('/', postDepartment);
router.get('/', getallDepartments);
router.get('/:id', getDepartment);
router.delete('/:id', deleteDepartment);
router.put('/:id', updateDepartment);

module.exports = router;