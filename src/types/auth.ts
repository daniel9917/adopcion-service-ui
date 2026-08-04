export type UserType = 'REGULAR' | 'ORGANIZATION';

export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = {
  token: string;
  expiresAt: string;
  userId: number;
  userType: UserType;
  name: string;
};

export type UserCreateRequest = {
  userType: UserType;
  name: string;
  lastName: string;
  email: string;
  password: string;
  city: string;
  phoneNumber: string;
};

export type UserResponse = {
  id: number;
  userType: UserType;
  name: string;
  lastName: string;
  email: string;
  city: string;
  phoneNumber: string;
  createdAt: string;
  updatedAt: string;
};

export type AuthSession = {
  token: string;
  expiresAt: string;
  userId: number;
  userType: UserType;
  name: string;
};
