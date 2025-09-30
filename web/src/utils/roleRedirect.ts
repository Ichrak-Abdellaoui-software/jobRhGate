export default function roleRedirect(user: any) {
    switch (user?.role) {
      case 'admin': return '/admin';
      case 'hr':    return '/hr';
      case 'employer': return '/myjobs';
      default: return '/';
    }
  }
  