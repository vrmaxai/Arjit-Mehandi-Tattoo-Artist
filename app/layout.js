/* =====================================================================
   ROOT LAYOUT — Arjit Mehandi & Tattoo Artist (Gomti Nagar, Lucknow, UP)
   Vikas Khand 1, Patrakar Puram, Gomti Plaza, near Prakash Fashion, Lucknow
   ===================================================================== */

export const metadata = {
  title: "Arjit Mehandi & Tattoo Artist | AI Review Generator",
  description:
    "Share your experience with Arjit Mehandi & Tattoo Artist at Vikas Khand 1, Patrakar Puram, Gomti Plaza, near Prakash Fashion, Gomti Nagar, Lucknow, Uttar Pradesh — bridal & occasion mehandi, Marwadi, Rajasthani, Arabic & 3D designs, home visit service, tattoo work and body piercing.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#f8f1ea",
        }}
      >
        {children}
      </body>
    </html>
  );
}
