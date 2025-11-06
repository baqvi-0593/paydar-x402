import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { 
  Send, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  ExternalLink,
  Shield,
  TrendingUp,
  AlertTriangle 
} from 'lucide-react';
import { useWallet } from '../hooks/useWallet';
import { toast } from 'sonner';

interface X402PageProps {
  language: 'en' | 'ur';
}

interface PaymentSession {
  sessionId: string;
  payer: string;
  payee: string;
  amount: number;
  status: 'pending' | 'submitted' | 'confirmed' | 'failed';
  txHash?: string;
  timestamp: number;
}

const translations = {
  en: {
    title: 'x402 Payments',
    subtitle: 'HTTP-based blockchain payments for Web2 apps',
    demoMode: 'Demo Mode',
    demoNotice: 'Demo mode active - Simulated payments without blockchain',
    liveNotice: 'Live mode - Real blockchain transactions',
    createPayment: 'Create Payment',
    paymentStatus: 'Payment Status',
    stats: 'Payment Statistics',
    compliance: 'Compliance Dashboard',
    receiverAddress: 'Receiver Address',
    amount: 'Amount (PKRC lamports)',
    sessionId: 'Session ID',
    generate: 'Generate',
    submit: 'Submit Payment',
    submitDemo: 'Submit Demo Payment',
    checkStatus: 'Check Status',
    status: 'Status',
    pending: 'Pending',
    submitted: 'Submitted',
    confirmed: 'Confirmed',
    failed: 'Failed',
    txHash: 'Transaction Hash',
    viewExplorer: 'View on Explorer',
    totalPayments: 'Total Payments',
    confirmedPayments: 'Confirmed',
    pendingPayments: 'Pending',
    totalVolume: 'Total Volume',
    proofOfReserves: 'Proof of Reserves',
    kycStatus: 'KYC Status',
    rateLimit: 'Rate Limit',
    compliant: 'Compliant',
    optional: 'Optional',
    lastAttestation: 'Last Attestation',
    howItWorks: 'How x402 Works',
    step1: '1. Create payment session with receiver and amount',
    step2: '2. Server verifies session signature (HMAC)',
    step3: '3. Transaction submitted to Solana blockchain',
    step4: '4. Poll status endpoint for confirmation',
    apiEndpoint: 'API Endpoint',
    copy: 'Copy',
    copied: 'Copied!',
    recentPayments: 'Recent Payments',
    noPayments: 'No payments yet. Create your first x402 payment!',
  },
  ur: {
    title: 'x402 پیمنٹس',
    subtitle: 'ویب 2 ایپس کے لیے HTTP پر مبنی بلاک چین پیمنٹس',
    demoMode: 'ڈیمو موڈ',
    demoNotice: 'ڈیمو موڈ فعال - بلاک چین کے بغیر نقلی پیمنٹس',
    liveNotice: 'لائیو موڈ - حقیقی بلاک چین لین دین',
    createPayment: 'پیمنٹ بنائیں',
    paymentStatus: 'پیمنٹ کی حیثیت',
    stats: 'پیمنٹ کے اعدادوشمار',
    compliance: 'تعمیل ڈیش بورڈ',
    receiverAddress: 'وصول کنندہ کا پتہ',
    amount: 'رقم (PKRC لیمپورٹس)',
    sessionId: 'سیشن ID',
    generate: 'بنائیں',
    submit: 'پیمنٹ جمع کریں',
    submitDemo: 'ڈیمو پیمنٹ جمع کریں',
    checkStatus: 'حیثیت چیک کریں',
    status: 'حیثیت',
    pending: 'زیر التوا',
    submitted: 'جمع شدہ',
    confirmed: 'تصدیق شدہ',
    failed: 'ناکام',
    txHash: 'ٹرانزیکشن ہیش',
    viewExplorer: 'ایکسپلورر پر دیکھیں',
    totalPayments: 'کل پیمنٹس',
    confirmedPayments: 'تصدیق شدہ',
    pendingPayments: 'زیر التوا',
    totalVolume: 'کل حجم',
    proofOfReserves: 'ذخائر کا ثبوت',
    kycStatus: 'KYC حیثیت',
    rateLimit: 'شرح کی حد',
    compliant: 'تعمیل',
    optional: 'اختیاری',
    lastAttestation: 'آخری تصدیق',
    howItWorks: 'x402 کیسے کام کرتا ہے',
    step1: '1. وصول کنندہ اور رقم کے ساتھ پیمنٹ سیشن بنائیں',
    step2: '2. سرور سیشن دستخط کی تصدیق کرتا ہے (HMAC)',
    step3: '3. سولانا بلاک چین پر ٹرانزیکشن جمع کرائیں',
    step4: '4. تصدیق کے لیے حیثیت اینڈ پوائنٹ چیک کریں',
    apiEndpoint: 'API اینڈ پوائنٹ',
    copy: 'کاپی',
    copied: 'کاپی ہو گیا!',
    recentPayments: 'حالیہ پیمنٹس',
    noPayments: 'ابھی کوئی پیمنٹ نہیں۔ اپنی پہلی x402 پیمنٹ بنائیں!',
  },
};

const API_BASE = import.meta.env.VITE_X402_API_URL || 'http://localhost:3001';

export function X402Page({ language }: X402PageProps) {
  const t = translations[language];
  const { connected, demoMode, address } = useWallet();

  const [receiverAddress, setReceiverAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [sessions, setSessions] = useState<PaymentSession[]>([]);
  const [stats, setStats] = useState({
    totalPayments: 0,
    confirmedPayments: 0,
    pendingPayments: 0,
    totalVolume: 0,
  });
  const [compliance, setCompliance] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Demo mode: Create initial demo sessions
  useEffect(() => {
    if (demoMode && sessions.length === 0) {
      const demoSessions: PaymentSession[] = [
        {
          sessionId: 'demo-session-1730000001',
          payer: 'Demo...Payer',
          payee: 'Demo...Merchant1',
          amount: 5000000,
          status: 'confirmed',
          txHash: '5K3...demo1',
          timestamp: Date.now() - 3600000,
        },
        {
          sessionId: 'demo-session-1730000002',
          payer: 'Demo...Payer',
          payee: 'Demo...Merchant2',
          amount: 2500000,
          status: 'confirmed',
          txHash: '7H9...demo2',
          timestamp: Date.now() - 1800000,
        },
        {
          sessionId: 'demo-session-1730000003',
          payer: 'Demo...Payer',
          payee: 'Demo...Service',
          amount: 1000000,
          status: 'submitted',
          txHash: '9M2...demo3',
          timestamp: Date.now() - 300000,
        },
      ];
      setSessions(demoSessions);
      
      setStats({
        totalPayments: 12,
        confirmedPayments: 10,
        pendingPayments: 2,
        totalVolume: 45000000,
      });

      setCompliance({
        sessionId: 'demo-session-latest',
        timestamp: Date.now(),
        checks: {
          proofOfReserves: {
            checked: true,
            status: 'compliant',
            reserveRatio: '100%',
          },
          kycStatus: {
            checked: true,
            status: 'optional',
            payerVerified: false,
          },
          rateLimit: {
            checked: true,
            status: 'ok',
            remaining: 98,
          },
        },
      });
    }
  }, [demoMode]);

  // Generate random session ID
  const generateSessionId = () => {
    const id = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    setSessionId(id);
  };

  // Generate HMAC signature (client-side helper for demo)
  const generateSessionSignature = async (sessionId: string): Promise<string> => {
    const encoder = new TextEncoder();
    const data = encoder.encode(sessionId);
    
    // For demo, using SHA-256 hash as signature
    // In production, this would be HMAC with shared secret
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  };

  // Submit payment
  const handleSubmitPayment = async () => {
    if (!receiverAddress || !amount || !sessionId) {
      toast.error('Please fill all fields');
      return;
    }

    if (!connected && !demoMode) {
      toast.error('Please connect wallet first');
      return;
    }

    setIsSubmitting(true);

    try {
      // Demo mode: Simulate payment without API call
      if (demoMode) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const demoTxHash = `${Math.random().toString(36).substr(2, 6)}...demo${Math.random().toString(36).substr(2, 4)}`;
        
        toast.success('Demo payment submitted successfully!');
        
        const newSession: PaymentSession = {
          sessionId,
          payer: address || 'Demo...Payer',
          payee: receiverAddress,
          amount: parseInt(amount),
          status: 'submitted',
          txHash: demoTxHash,
          timestamp: Date.now(),
        };

        setSessions([newSession, ...sessions]);
        
        // Update demo stats
        setStats(prev => ({
          totalPayments: prev.totalPayments + 1,
          confirmedPayments: prev.confirmedPayments,
          pendingPayments: prev.pendingPayments + 1,
          totalVolume: prev.totalVolume + parseInt(amount),
        }));
        
        // Clear form
        setReceiverAddress('');
        setAmount('');
        generateSessionId();

        // Simulate confirmation after 3 seconds
        setTimeout(() => {
          setSessions(prev =>
            prev.map(s =>
              s.sessionId === sessionId
                ? { ...s, status: 'confirmed' as const }
                : s
            )
          );
          setStats(prev => ({
            ...prev,
            confirmedPayments: prev.confirmedPayments + 1,
            pendingPayments: prev.pendingPayments - 1,
          }));
          toast.success('Demo payment confirmed!');
        }, 3000);
        
        setIsSubmitting(false);
        return;
      }

      // Live mode: Make actual API call
      const sessionSig = await generateSessionSignature(sessionId);

      const response = await fetch(`${API_BASE}/api/x402/pay`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          payer: address || 'DemoPayerPubkey1111111111111111111111111111',
          payee: receiverAddress,
          amount: parseInt(amount),
          sessionId,
          sessionSig,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('Payment submitted successfully!');
        
        const newSession: PaymentSession = {
          sessionId,
          payer: address || 'Demo Payer',
          payee: receiverAddress,
          amount: parseInt(amount),
          status: 'submitted',
          txHash: data.txHash,
          timestamp: Date.now(),
        };

        setSessions([newSession, ...sessions]);
        
        // Clear form
        setReceiverAddress('');
        setAmount('');
        generateSessionId();

        // Start polling for status
        pollSessionStatus(sessionId);
        
      } else {
        toast.error(data.error || 'Payment failed');
      }

    } catch (error: any) {
      toast.error('Failed to submit payment: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Poll session status
  const pollSessionStatus = async (sessionId: string) => {
    try {
      const response = await fetch(`${API_BASE}/api/x402/status/${sessionId}`);
      const data = await response.json();

      if (response.ok) {
        setSessions(prev =>
          prev.map(s =>
            s.sessionId === sessionId
              ? { ...s, status: data.status, txHash: data.txHash }
              : s
          )
        );

        // Continue polling if still pending
        if (data.status === 'submitted' || data.status === 'pending') {
          setTimeout(() => pollSessionStatus(sessionId), 3000);
        }
      }
    } catch (error) {
      console.error('Error polling status:', error);
    }
  };

  // Fetch stats
  const fetchStats = async () => {
    // Skip API call in demo mode - stats are already set
    if (demoMode) return;

    try {
      const response = await fetch(`${API_BASE}/api/x402/stats`);
      const data = await response.json();

      if (response.ok) {
        setStats({
          totalPayments: data.totalSessions || 0,
          confirmedPayments: data.confirmedPayments || 0,
          pendingPayments: data.pendingPayments || 0,
          totalVolume: data.totalVolume || 0,
        });
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  // Fetch compliance data
  const fetchCompliance = async () => {
    if (sessions.length === 0) return;
    
    // Skip API call in demo mode - compliance data is already set
    if (demoMode) return;

    try {
      const response = await fetch(`${API_BASE}/api/x402/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId: sessions[0].sessionId,
          checks: ['por', 'kyc', 'rateLimit'],
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setCompliance(data);
      }
    } catch (error) {
      console.error('Error fetching compliance:', error);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (sessions.length > 0) {
      fetchCompliance();
    }
  }, [sessions]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'submitted':
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      confirmed: 'default',
      submitted: 'secondary',
      pending: 'secondary',
      failed: 'destructive',
    };

    return (
      <Badge variant={variants[status] || 'secondary'}>
        {t[status as keyof typeof t] || status}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 dark:from-gray-900 dark:to-gray-800 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            {t.title}
          </h1>
          <p className="text-slate-600 dark:text-slate-300">{t.subtitle}</p>
          
          {/* Demo Mode Indicator */}
          {demoMode && (
            <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-amber-50 border border-amber-300 rounded-lg">
              <Badge variant="outline" className="bg-amber-100 text-amber-700 border-amber-400">
                {t.demoMode}
              </Badge>
              <span className="text-sm text-amber-700">{t.demoNotice}</span>
            </div>
          )}
          {!demoMode && connected && (
            <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 border border-emerald-300 rounded-lg">
              <Badge variant="outline" className="bg-emerald-100 text-emerald-700 border-emerald-400">
                Live
              </Badge>
              <span className="text-sm text-emerald-700">{t.liveNotice}</span>
            </div>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                {t.totalPayments}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalPayments}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                {t.confirmedPayments}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {stats.confirmedPayments}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                {t.pendingPayments}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {stats.pendingPayments}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                {t.totalVolume}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {(stats.totalVolume / 1000000).toFixed(2)} PKRC
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="create" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="create">{t.createPayment}</TabsTrigger>
            <TabsTrigger value="status">{t.paymentStatus}</TabsTrigger>
            <TabsTrigger value="compliance">{t.compliance}</TabsTrigger>
            <TabsTrigger value="how">{t.howItWorks}</TabsTrigger>
          </TabsList>

          {/* Create Payment Tab */}
          <TabsContent value="create">
            <Card>
              <CardHeader>
                <CardTitle>{t.createPayment}</CardTitle>
                <CardDescription>
                  Create a new x402 payment session
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>{t.receiverAddress}</Label>
                  <Input
                    value={receiverAddress}
                    onChange={(e) => setReceiverAddress(e.target.value)}
                    placeholder="DemoPayeePubkey111111111111111111111111111"
                  />
                </div>

                <div className="space-y-2">
                  <Label>{t.amount}</Label>
                  <Input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="1000000"
                  />
                </div>

                <div className="space-y-2">
                  <Label>{t.sessionId}</Label>
                  <div className="flex gap-2">
                    <Input value={sessionId} readOnly />
                    <Button onClick={generateSessionId} variant="outline">
                      {t.generate}
                    </Button>
                  </div>
                </div>

                <Button
                  onClick={handleSubmitPayment}
                  disabled={isSubmitting || (!connected && !demoMode)}
                  className={`w-full ${demoMode ? 'bg-amber-600 hover:bg-amber-700' : ''}`}
                >
                  <Send className="w-4 h-4 mr-2" />
                  {isSubmitting ? 'Submitting...' : (demoMode ? t.submitDemo : t.submit)}
                </Button>

                {!connected && !demoMode && (
                  <Alert>
                    <AlertTriangle className="w-4 h-4" />
                    <AlertDescription>
                      Please connect your wallet or enable Demo mode to use x402 payments
                    </AlertDescription>
                  </Alert>
                )}
                
                {demoMode && (
                  <Alert className="bg-amber-50 border-amber-200">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <AlertDescription className="text-amber-700">
                      Demo mode: Payments are simulated and won't appear on the blockchain
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Payment Status Tab */}
          <TabsContent value="status">
            <Card>
              <CardHeader>
                <CardTitle>{t.recentPayments}</CardTitle>
                <CardDescription>
                  Track your x402 payment sessions
                </CardDescription>
              </CardHeader>
              <CardContent>
                {sessions.length === 0 ? (
                  <div className="text-center text-slate-500 py-8">
                    {t.noPayments}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sessions.map((session) => (
                      <Card key={session.sessionId}>
                        <CardContent className="pt-6">
                          <div className="flex items-center justify-between">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                {getStatusIcon(session.status)}
                                <span className="text-sm font-mono">
                                  {session.sessionId.slice(0, 20)}...
                                </span>
                              </div>
                              <div className="text-sm text-slate-600">
                                {session.amount.toLocaleString()} lamports → {session.payee.slice(0, 12)}...
                              </div>
                              {session.txHash && (
                                <a
                                  href={`https://explorer.solana.com/tx/${session.txHash}?cluster=devnet`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                                >
                                  {t.viewExplorer} <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                            <div>{getStatusBadge(session.status)}</div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Compliance Tab */}
          <TabsContent value="compliance">
            <Card>
              <CardHeader>
                <CardTitle>{t.compliance}</CardTitle>
                <CardDescription>
                  Proof of Reserves, KYC, and compliance metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                {compliance ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Shield className="w-5 h-5 text-green-600" />
                        <div>
                          <div className="font-medium">{t.proofOfReserves}</div>
                          <div className="text-sm text-slate-600">
                            Reserve Ratio: {compliance.checks.proofOfReserves.reserveRatio}
                          </div>
                        </div>
                      </div>
                      <Badge className="bg-green-600">{t.compliant}</Badge>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <TrendingUp className="w-5 h-5 text-blue-600" />
                        <div>
                          <div className="font-medium">{t.kycStatus}</div>
                          <div className="text-sm text-slate-600">
                            {compliance.checks.kycStatus.status}
                          </div>
                        </div>
                      </div>
                      <Badge variant="secondary">{t.optional}</Badge>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Clock className="w-5 h-5 text-purple-600" />
                        <div>
                          <div className="font-medium">{t.rateLimit}</div>
                          <div className="text-sm text-slate-600">
                            Remaining: {compliance.checks.rateLimit.remaining} requests
                          </div>
                        </div>
                      </div>
                      <Badge variant="secondary">OK</Badge>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-slate-500 py-8">
                    Create a payment to view compliance data
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* How It Works Tab */}
          <TabsContent value="how">
            <Card>
              <CardHeader>
                <CardTitle>{t.howItWorks}</CardTitle>
                <CardDescription>
                  Understanding the x402 payment protocol
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold">
                      1
                    </div>
                    <p className="pt-1">{t.step1}</p>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold">
                      2
                    </div>
                    <p className="pt-1">{t.step2}</p>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold">
                      3
                    </div>
                    <p className="pt-1">{t.step3}</p>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold">
                      4
                    </div>
                    <p className="pt-1">{t.step4}</p>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  <div className="text-sm font-medium mb-2">{t.apiEndpoint}</div>
                  <code className="text-xs bg-slate-800 text-white px-3 py-2 rounded block">
                    POST {API_BASE}/api/x402/pay
                  </code>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
