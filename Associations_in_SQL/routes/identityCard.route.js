const express = require('express');
const router = express.Router();
const { getallIDs, getID, postID, deleteID, updateID } = require('../controllers/identityCard.controller');

router.post('/', postID);
router.get('/', getallIDs);
router.get('/:id', getID);
router.delete('/:id', deleteID);
router.put('/:id', updateID);

module.exports = router;