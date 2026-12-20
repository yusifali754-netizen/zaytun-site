/* ============================================================
   PRODUCTS. Everything on the Downloads page comes from here.

   UPDATE a product:
     1. Publish a new GitHub Release (tag e.g. "v1.1.0") with the new file attached.
     2. Change version, released, releaseTag and size below,
        and add a changelog entry at the top.

   ADD a product: copy a whole { ... } block, paste it after the
   last one (with a comma between) and edit it.

   Download link = github.com/<user>/<repo>/releases/download/<releaseTag>/<file>
   The Downloads page has one button: computers get the Windows file,
   Android phones get the Android file, and phones without a file yet
   (comingSoon: true, or iPhone) are sent to coming-soon.html.
   ============================================================ */
window.PRODUCTS = [
  {
    id: "zaytun-pharmacy",
    icon: "assets/img/icon-192.png",
    name: { en: "Zaytun Pharmacy", ar: "زيتون للصيدليات" },
    tagline: {
      en: "Offline sales, stock and insurance for pharmacies.",
      ar: "مبيعات ومخزون وتأمين للصيدليات بدون إنترنت."
    },
    version: "1.1.0",
    released: "2026-12-20",
    releaseTag: "v1.1.0",
    trialDays: 7,
    downloads: [
      {
        platform: "windows",
        file: "zaytun.exe",
        size: "",      // filled in from the release once it is published
        requirements: {
          en: "Portable: no installation needed, just download and run. Windows 10 or 11 (64-bit), 4 GB RAM.",
          ar: "تطبيق محمول لا يحتاج إلى تثبيت: حمّله وشغّله مباشرة. ويندوز 10 أو 11 (64-بت)، ذاكرة 4 جيجابايت."
        }
      },
      {
        platform: "android",
        file: "zaytun.apk",
        size: "",
        requirements: { en: "Android 8 or newer.", ar: "أندرويد 8 أو أحدث." }
      }
    ],
    changelog: [
      {
        version: "1.1.0",
        date: "2026-12-20",
        notes: {
          en: ["Zaytun for Android, for a single user.", "Updated Windows app."],
          ar: ["زيتون لأندرويد، لمستخدم واحد.", "تحديث نسخة ويندوز."]
        }
      },
      {
        version: "1.0.1",
        date: "2026-12-01",
        notes: {
          en: ["Fixes and improvements."],
          ar: ["إصلاحات وتحسينات."]
        }
      },
      {
        version: "1.0.0",
        date: "2026-11-29",
        notes: {
          en: ["First public release.", "Monthly and yearly stocktaking.", "Expense tracking and insights on the dashboard."],
          ar: ["أول إصدار عام.", "جرد شهري وسنوي.", "تتبّع المصروفات وإحصاءات في لوحة التحكم."]
        }
      }
    ],
    upcoming: {
      en: ["Multiple users: pharmacists in one pharmacy sharing the same stock", "Branches with online monitoring"],
      ar: ["تعدد المستخدمين: صيادلة في صيدلية واحدة يتشاركون المخزون نفسه", "الفروع مع المراقبة عبر الإنترنت"]
    }
  }
];
