const Category = require('../schemas/category-schema');
const asyncHandler = require('../utils/async-handler');
const ApiError = require('../utils/api-error');

const getCategoryList = asyncHandler(async (_req, res) => {
  const categories = await Category.find().sort({ createdAt: -1 });
  res.json({ ok: true, data: categories });
});

const InsertCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json({ ok: true, message: 'Category created.', data: category });
});

const UpdateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.cid, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) throw new ApiError(404, 'Category not found.');
  res.json({ ok: true, message: 'Category updated.', data: category });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.cid);
  if (!category) throw new ApiError(404, 'Category not found.');
  res.json({ ok: true, message: 'Category deleted.' });
});

module.exports = {
  getCategoryList,
  InsertCategory,
  UpdateCategory,
  deleteCategory,
};
