
import Link from 'next/link';
import { Home, BarChart3, BookOpen, Users, LineChart, PlusSquare, Calculator, Library, BookCopy, Bookmark } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { IngeniLearnLogo } from '@/components/icons';
import { useUser } from '@/hooks/use-user';

export default function Sidebar() {
  const { user } = useUser();
  return (
    <div className="hidden border-r bg-muted/40 md:block">
      <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <IngeniLearnLogo className="h-6 w-6 text-primary" />
            <span className="font-headline text-lg">IngeniLearn</span>
          </Link>
        </div>
        <div className="flex-1">
          <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
             <Link
                  href="/"
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
                >
                  <Home className="h-4 w-4" />
                  Home
                </Link>
            {user?.role === 'admin' || user?.role === 'superadmin' ? (
              <>
                <Link
                  href="/admin/users"
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
                >
                  <Users className="h-4 w-4" />
                  User Management
                </Link>
                <Link
                  href="/admin/analytics"
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
                >
                  <LineChart className="h-4 w-4" />
                  Users Analytics
                </Link>
                <Link
                  href="/admin/classes"
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
                >
                  <Library className="h-4 w-4" />
                  Class Management
                </Link>
                <Link
                  href="/admin/subjects"
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
                >
                  <BookCopy className="h-4 w-4" />
                  Subject Management
                </Link>
                <Link
                  href="/admin/units"
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
                >
                  <Bookmark className="h-4 w-4" />
                  Unit Management
                </Link>
                <Link
                  href="/admin/lessons"
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
                >
                  <PlusSquare className="h-4 w-4" />
                  Lesson Management
                </Link>
                <Link
                  href="/admin/numericals"
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
                >
                  <Calculator className="h-4 w-4" />
                  Numerical Management
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/lessons"
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
                >
                  <BookOpen className="h-4 w-4" />
                  My Lessons
                </Link>
                <Link
                  href="/progress"
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
                >
                  <BarChart3 className="h-4 w-4" />
                  My Progress
                </Link>
              </>
            )}
          </nav>
        </div>
        <div className="mt-auto p-4">
          <Card>
            <CardHeader className="p-2 pt-0 md:p-4">
              <CardTitle>Upgrade to Pro</CardTitle>
              <CardDescription>
                Unlock all features and get unlimited access to our support team.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-2 pt-0 md:p-4 md:pt-0">
              <Button size="sm" className="w-full">
                Upgrade
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
