
const Heading = ({
  title,
  textAlign = "text-center",
  stagger = 0.1,
  duration = 0.8,
}: { title: string; textAlign?: string; stagger?: number; duration?: number }) => {


  return (
    <div className={`relative mb-10 lg:mb-20 ${textAlign}`}>
      <h2
        className="font-extrabold text-3xl lg:text-4xl tracking-tight leading-tight"
        aria-label={title}
      >
        {title.split(" ").map((word, i) => (
          <span key={i} className="inline-block overflow-hidden mr-3 pb-2">
            <span
              style={{ animation: `khHeadingIn ${duration}s both`, animationDelay: `${i * stagger}s` }} className="word inline-block bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400"
            >
              {word}
            </span>
          </span>
        ))}
      </h2>

      {/* Decorative Underline */}
      <div 
        className={`underline-bar h-1.5 bg-brandOrange rounded-full mt-2 ${
          textAlign === "text-center" ? "mx-auto" : ""
        }`} 
      />
    </div>
  );
};

export default Heading;