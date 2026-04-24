const Post = require('../schemas/posts-schema');
const asyncHandler = require('../utils/async-handler');
const ApiError = require('../utils/api-error');

const getpostsdetails = asyncHandler(async (_req, res) => {
  const posts = await Post.find().populate('cat_id', '_id cat_name').populate('auth_id', '_id first_name last_name').sort({ createdAt: -1 });
  res.json({ ok: true, data: posts });
});

const addPosts = asyncHandler(async (req, res) => {
  const post = await Post.create(req.body);
  res.status(201).json({ ok: true, message: 'Post created.', data: post });
});

const updatePosts = asyncHandler(async (req, res) => {
  const post = await Post.findByIdAndUpdate(req.params.cid, req.body, {
    new: true,
    runValidators: true,
  });
  if (!post) throw new ApiError(404, 'Post not found.');
  res.json({ ok: true, message: 'Post updated.', data: post });
});

const deletePosts = asyncHandler(async (req, res) => {
  const post = await Post.findByIdAndDelete(req.params.cid);
  if (!post) throw new ApiError(404, 'Post not found.');
  res.json({ ok: true, message: 'Post deleted.' });
});

module.exports = {
  getpostsdetails,
  addPosts,
  updatePosts,
  deletePosts,
};
