import { Schema, model, models } from 'mongoose';
import bcrypt from 'bcryptjs';

const BCRYPT_HASH = /^\$2[aby]\$\d{2}\$/;
const STRONG_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

export const isPasswordHash = (value) => BCRYPT_HASH.test(value || '');

const userSchema = new Schema({
  username: {
    type: String,
    required: [true, 'El nombre de usuario es obligatorio'],
    trim: true,
    unique: true
  },
  email: {
    type: String,
    required: [true, 'El email es obligatorio'],
    trim: true,
    unique: true,
    validate: {
      validator: function(v) {
        return /\S+@\S+\.\S+/.test(v);
      },
      message: props => `${props.value} no es un email válido`
    }
  },
  password: {
    type: String,
    required: [true, 'La contraseña es obligatoria'],
    trim: true,
    // Never returned by queries unless explicitly requested with .select('+password').
    select: false,
    validate: {
      // The rule applies to the plain password; a stored hash is always valid.
      validator: (v) => isPasswordHash(v) || STRONG_PASSWORD.test(v),
      message: 'La contraseña debe tener al menos 8 caracteres, con mayúsculas, minúsculas, un número y un símbolo (@$!%*?&)'
    }
  },
  role: {
    type: String,
    default: 'user',
    enum: ['user', 'admin']
  }
}, {
  timestamps: true,
  versionKey: false,
  toJSON: {
    transform: (doc, ret) => {
      delete ret.password;
      return ret;
    }
  }
})

userSchema.pre('save', async function hashPassword() {
  if (this.isModified('password') && !isPasswordHash(this.password)) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

// Compares a login attempt with the stored password. Accounts created before
// passwords were hashed still hold plain text: they are accepted once and
// re-hashed, so nobody is locked out by the migration.
userSchema.methods.checkPassword = async function checkPassword(candidate) {
  if (!candidate || !this.password) return false;
  if (isPasswordHash(this.password)) {
    return bcrypt.compare(candidate, this.password);
  }
  if (candidate !== this.password) return false;
  const hash = await bcrypt.hash(candidate, 10);
  // updateOne skips the strength validator, which old passwords may not pass.
  await this.constructor.updateOne({ _id: this._id }, { password: hash });
  return true;
};

export default models.User || model('User', userSchema)
