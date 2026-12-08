import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role: "CLIENTE" | "ADMIN";
    };
  }

  interface User {
    id: string;
    role: "CLIENTE" | "ADMIN";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: "CLIENTE" | "ADMIN";
  }
}
