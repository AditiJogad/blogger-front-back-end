const USER_STATUS = Object.freeze({
  ACTIVE: 'active',
  INACTIVE: 'inactive',
});

const POST_STATUS = Object.freeze({
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ACTIVE: 'active',
  INACTIVE: 'inactive',
});

const COMMENT_STATUS = Object.freeze({
  ACTIVE: 'active',
  PENDING: 'pending',
  REJECTED: 'rejected',
});

module.exports = {
  USER_STATUS,
  POST_STATUS,
  COMMENT_STATUS,
};
