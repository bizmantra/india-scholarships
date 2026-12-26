import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'IndiaScholarships — Find Verified Scholarships for Indian Students';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: '64px 72px',
                    background: 'linear-gradient(135deg, #EEF4FF 0%, #FFFFFF 55%, #F8FAFC 100%)',
                    fontFamily: 'sans-serif',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div
                        style={{
                            width: 56,
                            height: 56,
                            borderRadius: 16,
                            background: '#F97316',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#FFFFFF',
                            fontSize: 28,
                            fontWeight: 900,
                        }}
                    >
                        IS
                    </div>
                    <div style={{ fontSize: 32, fontWeight: 800, color: '#0F172A' }}>
                        IndiaScholarships
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.08, color: '#0F172A' }}>
                        Find Verified
                        <br />
                        <span style={{ color: '#2563EB' }}>Scholarships in India</span>
                    </div>
                    <div style={{ fontSize: 26, color: '#475569', maxWidth: 920 }}>
                        Government, corporate CSR, and private trust schemes — plus official portal guides and free student calculators.
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 22, color: '#64748B', fontWeight: 600 }}>
                    <span>indiascholarships.in</span>
                    <span>Official Sources First · Updated for 2026</span>
                </div>
            </div>
        ),
        { ...size }
    );
}
