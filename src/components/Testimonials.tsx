const testimonials = [
  ['Vaibhav Mishra', 'Humare group mein hamesha confusion hota tha ki kisne kitna diya, ab wo nahi hota.', 'hi-Latn'],
  ['Nitin Kushwah', 'Used it on a trip with 5 people. Honestly just nice to not have to remember who paid for what.'],
  ['Shreyansh Singh', 'Groceries, rent, random pizza orders, sab ek jagah track ho jata hai. Pehle alag alag jagah likhte the.', 'hi-Latn'],
  ['Saiyam Bajpai', 'App is simple, didn’t have to figure anything out, just added expenses as we went.'],
  ['Astha', 'Me and my roommates have been using this for like a month now. Way easier than the group chat math we used to do.'],
  ['Ravindra Singh', 'Nothing fancy, just does what it says, which is honestly all I wanted.'],
  ['Udit Amoda', 'Been splitting bills with 3 roommates for a while now. This is the first app we didn’t stop using after a week.'],
  ['Arpit Verma', 'Switched from writing it on a whiteboard in the kitchen to this. Overdue change honestly.'],
  ['Pranjal Jain', 'Trip planning is already stressful enough. Nice that the money part isn’t also a mess now.'],
  ['Palak', 'Sabse acchi baat ye hai ki settle karne ke liye sirf ek transfer karna padta hai, pehle sabko alag alag bhejna padta tha.', 'hi-Latn'],
  ['Arnav Varma', 'My friend group has one person who always forgets to pay back. This at least makes it visible to everyone now.'],
  ['Ojas Ojha', 'Used a couple of similar apps before, this one just felt less cluttered, stuck with it.'],
];

const accents = ['bg-lime', 'bg-lilac', 'bg-sky'];
const grid = 'grid gap-4 md:grid-cols-3';

export function Testimonials() {
  const cards = testimonials.map(([name, quote, language], index) => (
    <figure key={name} className="flex flex-col justify-between gap-6 rounded-lg border border-line bg-surface p-6 lg:p-8">
      <blockquote lang={language} className="text-lg font-medium leading-relaxed tracking-tight">
        “{quote}”
      </blockquote>
      <figcaption className="flex items-center gap-3 text-sm font-bold">
        <span aria-hidden="true" className={`grid size-10 place-items-center rounded-full font-display text-contrast ${accents[index % 3]}`}>
          {name.split(' ').map(part => part[0]).join('')}
        </span>
        {name}
      </figcaption>
    </figure>
  ));

  return (
    <section id="testimonials" aria-labelledby="testimonials-title" className="scroll-mt-16 border-t border-line bg-surface-alt py-14 md:py-20">
      <div className="container-page">
        <h2 id="testimonials-title" className="section-title mb-9">What people say about Splivia</h2>
        <div className={grid}>{cards.slice(0, 3)}</div>
        <details className="group mt-6">
          <summary className="mx-auto flex w-fit cursor-pointer list-none items-center gap-3 rounded-full border border-line-strong bg-surface px-5 py-3 text-sm font-bold hover:bg-lime hover:text-on-lime [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">Read {cards.length - 3} more</span>
            <span className="hidden group-open:inline">Show fewer</span>
            <span aria-hidden="true" className="text-xl leading-none group-open:rotate-45">+</span>
          </summary>
          <div className={`${grid} mt-6`}>{cards.slice(3)}</div>
        </details>
      </div>
    </section>
  );
}
