// The demo (add ?demo to the address): made-up emails, resumes and a pretend Gmail, so the app can be tried and tested
// without signing in to anything. It goes through the same code as the real thing; only Gmail and the files are pretend.
import { zip } from "./docx.js";
import { newDb } from "./pipeline.js";

export const ME = "sam.example@example.com";
const MAILS = [
  ["Priya Rao <priya.rao@pacerstaffing.example>", "Sr. Java Full Stack Developer || Dallas, TX || C2C", `Hi Sam,

Please find the job details below and let me know if you are interested.

Job Title: Senior Java Full Stack Developer
End Client: Northwind Bank
Location: Dallas, TX (Hybrid - 3 days onsite)
Duration: 12+ Months
Rate: $65/hr on C2C
Visa: GC, USC, H1B

Job Description:
- 10+ years of experience with Java, Spring Boot and microservices
- Strong Angular and TypeScript on the front end
- Experience with Kafka, AWS, Docker and Jenkins

Thanks & Regards,
Priya Rao
Pacer Staffing LLC
Phone: (469) 555-0142`],
  ["John Smith <john.smith@apexsystems.example>", "React Frontend Developer - Remote", `Hello,

We need a React Frontend Developer for a long term contract.

Location: Remote
Pay Rate: $60 - $70/hr
Responsibilities:
Build screens with React, Redux and TypeScript, test them with Jest, and work with Node.js services on Azure.

Best regards,
John Smith
Apex Systems Inc
732-555-0199`],
  ["Anita Kumar <anita@techglobal.example>", "Backend Engineer/AWS – Jersey City, NJ – 6 months", `Dear Sam,

Role: Backend Engineer
Client: Contoso Insurance
W2 only, no C2C. Cannot sponsor.
Required Skills: Java 17, Spring Boot, AWS Lambda, DynamoDB, Terraform, Kubernetes. Nice to have: Go.

Regards,
Anita Kumar
Tech Global Solutions`],
  ["Chris Bennett via LinkedIn <cf13c5e8-2cfc-4219-a189-c49971d1417a@reply.linkedin.com>", "Chris sent you a message: Java Developer role in Austin, TX", `Hi Sam,

I have a Java Developer role in Austin, TX with Spring Boot, Oracle and Angular. It's a 1 year contract on W2.
https://www.linkedin.com/messaging/thread/2-demo/

Chris Bennett
Senior Recruiter at Fabrikam`],
  ["Job Alerts <no-reply@alerts.example>", "12 new Java jobs for you", "See the new jobs."],
  ["Shop <orders@shop.example>", "Your order has shipped", "Your receipt is attached. Thank you for your order."],
];
const RESUMES = {
  "Java Angular AWS.docx": ["Senior Java Full Stack Developer", "10 years building banking apps with Java, Spring Boot, Angular, TypeScript and AWS.", "Java 17, Spring Boot, Microservices, Angular, TypeScript, Kafka, AWS, Docker, Jenkins, Oracle, SQL"],
  "React Frontend.docx": ["Senior React Frontend Developer", "9 years building web apps with React, Redux, TypeScript and Node.js on Azure.", "React, Redux, TypeScript, JavaScript, Node.js, Jest, Azure, HTML, CSS"],
  "Java Backend.docx": ["Senior Java Backend Developer", "11 years of Java services on AWS with Kubernetes and Terraform.", "Java 17, Spring Boot, Kubernetes, AWS Lambda, DynamoDB, Terraform, Kafka, PostgreSQL"],
};
const docx = ([headline, summary, skills]) => {
  const p = (t, style = "") => `<w:p>${style && `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>`}<w:r><w:t>${t}</w:t></w:r></w:p>`;
  const body = [p("Sam Example", "Title"), p(headline, "Heading1"), p("Professional Summary", "Heading2"), p(summary), p("Technical Skills", "Heading2"), p(skills),
    p("Professional Experience", "Heading2"), p(`Northwind Bank, ${headline}, Jan 2022 - Present`), p("Built and ran services with " + skills, "ListParagraph"),
    p("Contoso, Developer, Feb 2016 - Dec 2021"), p("Built web apps with " + skills, "ListParagraph"), p("Education: BS in Computer Science")].join("");
  return zip({ "word/document.xml": `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}</w:body></w:document>` }, "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
};
export const folder = { name: "Sample resumes", async *values() {
  let t = 1.7e12;
  for (const [name, text] of Object.entries(RESUMES)) { const file = new File([docx(text)], name, { lastModified: t += 1000 }); yield { kind: "file", name, getFile: async () => file }; }
} };

const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_");
const message = i => {
  const [from, subject, body] = MAILS[i], at = new Date(Date.now() - (i * 5 + 1) * 3600e3), head = { From: from, Subject: subject, Date: at.toUTCString(), "Message-ID": `<demo-${i}@example.com>` };
  return { id: "demo" + i, threadId: "t" + i, internalDate: String(+at), payload: { mimeType: "text/plain", headers: Object.entries(head).map(([name, value]) => ({ name, value })), body: { data: b64(body) } } };
};
const pause = () => new Promise(r => setTimeout(r, 250));
export const gmail = { auth: { ok: true }, sent: [],
  async list() { await pause(); return MAILS.map((_, i) => "demo" + i); },
  async headers(id) { await pause(); return message(+id.slice(4)); },
  async full(id) { await pause(); return message(+id.slice(4)); },
  async deliver(m, send) { await pause(); await m.resume.bytes(); this.sent.push({ ...m, send }); } };

export async function db() {
  const d = newDb();
  Object.assign(d.settings, { gmail_address: ME, candidate_name: "Sam Example", candidate_phone: "555-010-0000", candidate_email: ME, test_recipient: ME });
  return d;
}
