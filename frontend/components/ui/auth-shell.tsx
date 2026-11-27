import Breadcrumb from '@/components/shared/Breadcrumb';
import Image from 'next/image';
import { Card } from './card';

export function AuthShell({ crumb, title, subtitle, children }: { crumb: string; title: string; subtitle: string; children: React.ReactNode }) {
    return (
        <main className="relative min-h-screen flex items-center justify-center px-4">
            <Breadcrumb className="absolute top-6 left-6" items={[{ label: 'Home', href: '/' }, { label: crumb }]} />
            <div className="w-full max-w-md animate-fade-in">
                <div className="text-center mb-8">
                    <Image src="/logo.png" alt="VaultQ" className="w-12 h-12 object-contain mx-auto mb-5" width={48} height={48} />
                    <h1 className="font-display text-4xl">{title}</h1>
                    <p className="text-muted-foreground text-sm mt-2">{subtitle}</p>
                </div>
                <Card className="p-6 sm:p-8">{children}</Card>
            </div>
        </main>
    );
}
