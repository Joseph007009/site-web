const mongoose = require('mongoose');
const slugify = require('slugify');

// Helper to generate a slug
const generateSlug = (title) => {
  return slugify(title, { lower: true, strict: true, trim: true });
};

const ArticleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
      minlength: [10, 'Content must be at least 10 characters'],
    },
    excerpt: {
      type: String,
      maxlength: [500, 'Excerpt cannot exceed 500 characters'],
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Cybersecurity',
        'Networking',
        'Cryptography',
        'OSINT',
        'Reverse Engineering',
        'Web Security',
        'Forensics',
        'Malware Analysis',
        'CTF Writeup',
        'Attack Analysis',
        'General',
      ],
      default: 'General',
    },
    tags: [
      {
        type: String,
        trim: true,
        maxlength: [30, 'Tag cannot exceed 30 characters'],
      },
    ],
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
    },
    articleType: {
      type: String,
      enum: ['standard', 'ctf_writeup', 'attack_analysis'],
      default: 'standard',
    },
    // CTF Writeup specific fields
    ctfMeta: {
      eventName: { type: String, default: '' },
      challengeName: { type: String, default: '' },
      difficulty: {
        type: String,
        enum: ['Easy', 'Medium', 'Hard', 'Insane', ''],
        default: '',
      },
      points: { type: Number, default: 0 },
      category: { type: String, default: '' },
      solvedAt: { type: Date, default: null },
      tools: [{ type: String }],
      flags: [{ type: String }],
    },
    // Attack analysis specific fields
    attackMeta: {
      attackVector: { type: String, default: '' },
      cvssScore: { type: Number, min: 0, max: 10, default: null },
      cveId: { type: String, default: '' },
      mitigation: { type: String, default: '' },
      affectedSystems: [{ type: String }],
      mitreTechniques: [{ type: String }],
    },
    coverImage: {
      type: String,
      default: null,
    },
    views: {
      type: Number,
      default: 0,
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    readingTime: {
      type: Number, // in minutes
      default: 1,
    },
    featuredOrder: {
      type: Number,
      default: null,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
ArticleSchema.index({ slug: 1 });
ArticleSchema.index({ author: 1 });
ArticleSchema.index({ category: 1 });
ArticleSchema.index({ tags: 1 });
ArticleSchema.index({ status: 1 });
ArticleSchema.index({ publishedAt: -1 });
ArticleSchema.index({ views: -1 });
ArticleSchema.index({
  title: 'text',
  content: 'text',
  excerpt: 'text',
  tags: 'text',
});

// ─── Virtual: comment count ───────────────────────────────────────────────────
ArticleSchema.virtual('commentCount', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'article',
  count: true,
});

// ─── Pre-save: slug + excerpt + reading time ──────────────────────────────────
ArticleSchema.pre('save', async function (next) {
  // Generate slug from title if new or title changed
  if (this.isNew || this.isModified('title')) {
    let baseSlug = generateSlug(this.title);
    let slug = baseSlug;
    let counter = 1;
    // Ensure uniqueness
    while (await mongoose.model('Article').findOne({ slug, _id: { $ne: this._id } })) {
      slug = `${baseSlug}-${counter++}`;
    }
    this.slug = slug;
  }

  // Auto-generate excerpt from content if not provided
  if (this.isModified('content') && !this.excerpt) {
    const plainText = this.content.replace(/[#*`>\-\[\]()!]/g, '').replace(/\n/g, ' ').trim();
    this.excerpt = plainText.substring(0, 300) + (plainText.length > 300 ? '...' : '');
  }

  // Calculate reading time (avg 200 words/min)
  if (this.isModified('content')) {
    const wordCount = this.content.split(/\s+/).length;
    this.readingTime = Math.max(1, Math.round(wordCount / 200));
  }

  // Set publishedAt when status changes to published
  if (this.isModified('status') && this.status === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
  }

  next();
});

// ─── Method: Increment views ──────────────────────────────────────────────────
ArticleSchema.methods.incrementViews = async function () {
  this.views += 1;
  return await this.save({ validateBeforeSave: false });
};

module.exports = mongoose.model('Article', ArticleSchema);
