import Breadcrumb from '@/components/shared/Breadcrumb';
import { LogoMark } from '@/components/ui/logo';
import { Card } from './card';

export function AuthShell({ crumb, title, subtitle, children }: { crumb: string; title: string; subtitle: string; children: React.ReactNode }) {
    return (
        <main className="relative min-h-screen flex items-center justify-center px-4">
            <Breadcrumb className="absolute top-6 left-6" items={[{ label: 'Home', href: '/' }, { label: crumb }]} />
            <div className="w-full max-w-md animate-fade-in">
                <div className="text-center mb-8">
                    <LogoMark className="mx-auto mb-5 h-12 w-12" title="VaultQ" />
                    <h1 className="font-display text-4xl">{title}</h1>
                    <p className="text-muted-foreground text-sm mt-2">{subtitle}</p>
                </div>
                <Card className="p-6 sm:p-8">{children}</Card>
            </div>
        </main>
    );
}
