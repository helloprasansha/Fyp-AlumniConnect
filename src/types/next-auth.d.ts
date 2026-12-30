
import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
      collegeId: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    role: string;
    collegeId: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: string;
    collegeId: string | null;
  }
}
