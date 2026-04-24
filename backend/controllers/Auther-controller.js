const Author = require('../schemas/auther-schema');
const asyncHandler = require('../utils/async-handler');
const ApiError = require('../utils/api-error');

const getAllAutherList = asyncHandler(async (_req, res) => {
  const authors = await Author.find().sort({ createdAt: -1 });
  res.json({ ok: true, data: authors });
});

const InsertAuther = asyncHandler(async (req, res) => {
  const author = await Author.create(req.body);
  res.status(201).json({ ok: true, message: 'Author created.', data: author });
});

const UpdateAuther = asyncHandler(async (req, res) => {
  const author = await Author.findByIdAndUpdate(req.params.cid, req.body, {
    new: true,
    runValidators: true,
  });
  if (!author) throw new ApiError(404, 'Author not found.');
  res.json({ ok: true, message: 'Author updated.', data: author });
});

const deleteAuther = asyncHandler(async (req, res) => {
  const author = await Author.findByIdAndDelete(req.params.cid);
  if (!author) throw new ApiError(404, 'Author not found.');
  res.json({ ok: true, message: 'Author deleted.' });
});

module.exports = {
  getAllAutherList,
  InsertAuther,
  UpdateAuther,
  deleteAuther,
};
