import { useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingLine from "@/components/FloatingLine";
import { useLanguage } from "@/context/useLanguage";

const CONTACT_EMAIL = "japlantours.srilanka@gmail.com";

interface PolicySection {
  title: string;
  paragraphs: string[];
  list?: string[];
}

interface Policy {
  title: string;
  updated: string;
  intro: string;
  sections: PolicySection[];
  contact: string;
}

// Describes what the website actually does (see Testimonials.tsx, CustomTourBuilder.tsx,
// ScheduledTours.tsx, api/google-reviews.ts). Update this page if that changes.
const POLICY: Record<"en" | "ja", Policy> = {
  en: {
    title: "Privacy Policy",
    updated: "Last updated: 1 December 2026",
    intro:
      "This policy explains what information JapLan Tours (“we”) collects through www.japlantours.com, and how we use it.",
    sections: [
      {
        title: "1. Reviews you submit on this website",
        paragraphs: [
          "When you submit a review, we collect your name, country, city, star rating, comment, any photos you add, and whether you asked us to blur faces in them. This is saved in our database (Google Firebase), and we receive an email notice through FormSubmit.",
          "After we approve a review, your name, location, rating, comment and photos are shown publicly on this website. If you asked, we blur faces in your photos before they are shown.",
        ],
      },
      {
        title: "2. Tour requests and messages",
        paragraphs: [
          "When you book a tour, use the Custom Tour Builder or contact us, your message is sent from your own email app or LINE. We use it only to plan your trip and reply to you. The website itself does not store these messages.",
        ],
      },
      {
        title: "3. Google reviews",
        paragraphs: [
          "We show reviews that people have posted publicly on our Google Business Profile, with the reviewer’s name and profile photo as shown on Google. To do this, our website reads our own Business Profile through Google’s Business Profile API, with permission from our Google account.",
          "We use this access only to display our Google reviews and link to our Google page. We do not post, change or delete anything on Google, and we do not collect any information about website visitors through it. Our use of information received from Google APIs adheres to the Google API Services User Data Policy, including the Limited Use requirements.",
          "If you use “Copy review & open Google”, your review text is copied only on your own device so you can paste it on Google yourself.",
        ],
      },
      {
        title: "4. Information stored in your browser",
        paragraphs: [
          "We do not use analytics, advertising or tracking cookies. Your browser keeps your language choice and a copy of the public reviews so the page loads faster.",
        ],
      },
      {
        title: "5. Services we use",
        paragraphs: ["We do not sell your information. We use these services to run the website:"],
        list: [
          "Google Firebase: stores reviews submitted on this website",
          "Vercel: hosts the website (standard server logs, such as IP addresses)",
          "FormSubmit: emails us when a review is submitted",
          "Google Business Profile: provides our Google reviews",
          "LINE and email: if you contact us there",
        ],
      },
      {
        title: "6. Your choices",
        paragraphs: [
          `You can ask us to correct or remove your review, your photos or any other information you sent us by emailing ${CONTACT_EMAIL}. Reviews you posted on Google can be edited or deleted by you on Google.`,
        ],
      },
      {
        title: "7. Changes to this policy",
        paragraphs: ["If we change this policy, we will update this page and the date above."],
      },
    ],
    contact: "Contact",
  },
  ja: {
    title: "プライバシーポリシー",
    updated: "最終更新日：2026年12月1日",
    intro:
      "本ポリシーは、JapLan Tours（以下「当社」）が www.japlantours.com を通じて収集する情報と、その利用方法について説明するものです。",
    sections: [
      {
        title: "1. 本サイトで投稿された口コミ",
        paragraphs: [
          "口コミを投稿いただく際、お名前、国、都市、星の評価、コメント、追加された写真、および顔へのぼかし希望の有無をお預かりします。これらは当社のデータベース（Google Firebase）に保存され、FormSubmit を通じて当社にメールで通知されます。",
          "当社が承認した口コミは、お名前、地域、評価、コメント、写真が本サイト上に公開されます。ご希望の場合は、公開前に写真の顔にぼかしを入れます。",
        ],
      },
      {
        title: "2. ツアーのご依頼・お問い合わせ",
        paragraphs: [
          "ツアーのご予約、カスタムツアービルダーのご利用、お問い合わせの際は、お客様ご自身のメールアプリまたは LINE からメッセージが送信されます。当社はこれを旅行の計画とご返信のためにのみ利用します。本サイト自体はこれらのメッセージを保存しません。",
        ],
      },
      {
        title: "3. Googleの口コミ",
        paragraphs: [
          "当社の Google ビジネスプロフィールに公開投稿された口コミを、Google 上に表示されている投稿者名とプロフィール写真とともに掲載しています。そのため、本サイトは当社の Google アカウントの許可のもと、Google Business Profile API を通じて当社自身のビジネスプロフィールを読み取ります。",
          "このアクセスは、Google の口コミの表示と当社 Google ページへのリンクのためにのみ使用します。Google 上での投稿・変更・削除は行わず、これを通じてサイト訪問者の情報を収集することもありません。Google API から受け取った情報の利用は、限定使用の要件を含む Google API サービスのユーザーデータに関するポリシーに準拠します。",
          "「コピーしてGoogleを開く」をご利用の場合、口コミの文章はお客様ご自身の端末内でのみコピーされ、Google へはお客様ご自身で貼り付けて投稿していただきます。",
        ],
      },
      {
        title: "4. ブラウザに保存される情報",
        paragraphs: [
          "当社は、アクセス解析・広告・トラッキング用の Cookie を使用していません。ブラウザには、選択された言語と、ページを速く表示するための公開口コミのコピーのみが保存されます。",
        ],
      },
      {
        title: "5. 利用しているサービス",
        paragraphs: ["当社がお客様の情報を販売することはありません。本サイトの運営には、以下のサービスを利用しています。"],
        list: [
          "Google Firebase：本サイトで投稿された口コミの保存",
          "Vercel：本サイトのホスティング（IPアドレスなどの標準的なサーバーログ）",
          "FormSubmit：口コミ投稿時の当社へのメール通知",
          "Google ビジネスプロフィール：Google の口コミの提供",
          "LINE・メール：お問い合わせいただいた場合",
        ],
      },
      {
        title: "6. お客様の選択",
        paragraphs: [
          `ご自身の口コミや写真、その他当社にお送りいただいた情報の訂正・削除をご希望の場合は、${CONTACT_EMAIL} までメールでご連絡ください。Google に投稿された口コミは、お客様ご自身で Google 上から編集・削除できます。`,
        ],
      },
      {
        title: "7. 本ポリシーの変更",
        paragraphs: ["本ポリシーを変更する場合は、本ページと上記の日付を更新します。"],
      },
    ],
    contact: "お問い合わせ",
  },
};

const Privacy = () => {
  const { language } = useLanguage();
  const policy = POLICY[language];

  useEffect(() => {
    const prev = document.title;
    document.title = `${policy.title} | JapLan Tours`;
    return () => {
      document.title = prev;
    };
  }, [policy.title]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      {/* Dark title band: the navbar starts transparent with white text */}
      <header className="bg-foreground pt-32 pb-14 md:pt-40 md:pb-16">
        <div className="container mx-auto px-6">
          <div className="mx-auto max-w-3xl">
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-background [word-break:auto-phrase]">
              {policy.title}
            </h1>
            <p className="mt-3 text-sm text-background/60">{policy.updated}</p>
          </div>
        </div>
      </header>
      <main className="container mx-auto px-6 pt-12 pb-24">
        <article className="mx-auto max-w-3xl">
          <p className="text-lg leading-relaxed text-foreground">{policy.intro}</p>

          {policy.sections.map((section) => (
            <section key={section.title} className="mt-10">
              <h2 className="font-serif text-2xl font-bold text-foreground">{section.title}</h2>
              {section.paragraphs.map((p) => (
                <p key={p} className="mt-3 leading-relaxed text-muted-foreground">
                  {p}
                </p>
              ))}
              {section.list && (
                <ul className="mt-3 list-disc space-y-1.5 pl-6 text-muted-foreground">
                  {section.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <section className="mt-12 rounded-2xl border border-border bg-card/60 p-6">
            <h2 className="font-serif text-xl font-bold text-foreground">{policy.contact}</h2>
            <p className="mt-2 text-muted-foreground">JapLan Tours, Sri Lanka</p>
            <a href={`mailto:${CONTACT_EMAIL}`} className="mt-1 inline-block font-medium text-accent hover:underline">
              {CONTACT_EMAIL}
            </a>
          </section>
        </article>
      </main>
      <Footer />
      <FloatingLine />
    </div>
  );
};

export default Privacy;
