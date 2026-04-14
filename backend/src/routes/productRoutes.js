const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const ctrl = require('../controllers/productController');

const uploadDir = path.join(__dirname, '..', 'uploads');
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '-'))
});
const upload = multer({ storage });

const uploadFields = upload.fields([
  { name: 'images', maxCount: 10 },
  { name: 'variantImages', maxCount: 20 },
]);

router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getById);
router.post('/ai/enhance', ctrl.enhanceWithAi);

// admin actions (multipart/form-data)
router.post('/', uploadFields, ctrl.create);
router.put('/:id', uploadFields, ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;