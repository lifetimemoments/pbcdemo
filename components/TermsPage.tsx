import React, { type CSSProperties } from 'react';

const decorativeBalloons: CSSProperties[] = [
  {
    top: '-80px',
    left: '4%',
    '--balloon-size': '220px',
    '--balloon-color-light': '#bfdbfe',
    '--balloon-color-dark': '#1d4ed8',
    '--balloon-duration': '20s',
  } as CSSProperties,
  {
    top: '20%',
    right: '-60px',
    '--balloon-size': '180px',
    '--balloon-color-light': '#93c5fd',
    '--balloon-color-dark': '#1e3a8a',
    '--balloon-duration': '24s',
  } as CSSProperties,
  {
    bottom: '-70px',
    left: '18%',
    '--balloon-size': '150px',
    '--balloon-color-light': '#60a5fa',
    '--balloon-color-dark': '#1d4ed8',
    '--balloon-duration': '22s',
  } as CSSProperties,
];

const Section: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
  <div className="bg-white p-6 rounded-xl shadow-soft">
    <h2 className="text-2xl font-bangers font-normal tracking-wide mb-4 border-b pb-3 leading-tight">{title}</h2>
    <div className="space-y-2 text-slate-600 leading-relaxed">
      {children}
    </div>
  </div>
);

export const TermsPage: React.FC = () => {
  return (
    <div className="relative overflow-hidden bg-brand-background py-16 sm:py-24 animate-bounceIn">
      <div className="confetti-overlay" aria-hidden="true" style={{ opacity: 0.45 }} />
      {decorativeBalloons.map((style, index) => (
        <span
          key={index}
          aria-hidden="true"
          className="balloon animate-float-slow"
          style={style}
        />
      ))}
      <div className="relative container mx-auto px-4 z-10">
        <div className="text-center mb-12">
          <h1 className="bubbly-hero-title text-4xl sm:text-5xl lg:text-6xl font-normal mb-4">
            Terms & Conditions
          </h1>
          <p className="text-lg text-slate-600 max-w-3xl mx-auto">
            It is the responsibility of the person who is hiring the equipment to ensure that all possible steps are taken to avoid injury or damage to the equipment. Please ensure that the following safety instructions are followed:
          </p>
        </div>
        <div className="max-w-4xl mx-auto space-y-8">
          <Section title="Supervision and User Safety">
            <ul className="list-disc list-inside space-y-2">
              <li>In the case of children’s bouncy castle hires, a responsible person over the age of 18 must supervise the equipment at all times. This person must not be under the influence of alcohol or drugs.</li>
              <li>You must adhere to the guidelines regarding the number of people allowed on the equipment at any one time. You will be told how many people may use it at once, and you can also find this information printed on the inflatable.</li>
              <li>Ensure that no person with a history of heart, neck or back problems, high blood pressure or joint or bone weakness uses the equipment. Also any person who feels unwell should be removed immediately.</li>
              <li>If you are hiring the Disco Dome, please be aware that this item has flashing lights. The hirer is responsible for the health and safety of the user. Danger of epileptic fit or injury/damage for people with sensitive vision should be assessed before use.</li>
              <li>If you are hiring a soft play set, do not sit or place children on the soft play shapes as they could fall off.</li>
            </ul>
          </Section>
          
          <Section title="Rules of Use">
            <ul className="list-disc list-inside space-y-2">
                <li>No food, drinks or chewing gum to be consumed on or near the equipment – This is to avoid choking and mess (Please note if the equipment is collected in a dirty condition then the person hiring it will incur a cleaning charge)</li>
                <li>No person wearing high heeled shoes or any other type of shoe is to stand on the play mats provided with the soft play sets. Any heel marks will result in the hirer being charged for replacement mats.</li>
                <li>If you are hiring a ball pond, please ensure that the balls are not thrown as this can lead to them being damaged or lost. All balls must be in the ball pond when we come to collect it.</li>
                <li>All shoes, glasses, jewellery and badges MUST be removed before using the equipment.</li>
                <li>No smoking, fireworks, bonfires or barbecues near the equipment.</li>
                <li>Climbing, hanging or sitting on the walls of inflatables is dangerous and must not be allowed.</li>
                <li>Don’t allow children to push each other, collide, fight, wrestle, somersault or behave in any other way that is likely to cause injury or damage the equipment.</li>
                <li>Do not allow anyone to bounce on the front safety step. It is there to assist users getting on or off the inflatable – bouncing on it could result in injury.</li>
                <li>No pets, toys or sharp instruments to be allowed on or near the equipment.</li>
            </ul>
          </Section>

          <Section title="Equipment Operation">
             <ul className="list-disc list-inside space-y-2">
                <li>Do not allow anyone to be on the inflatable during inflation or deflation as this is very dangerous. Furthermore, never switch the blower on or off when the inflatable is in use.</li>
                <li>If the inflatable becomes wet, it should not be used as it will be extremely slippery and could lead to injury.</li>
                <li>In the event of rain, all users must come off the inflatable but leave it inflated. After rain showers, any wetness, including bubbling (which is normal) can be dried with a towel. Please ensure it is completely dry before using it again.</li>
                <li>In the event that the blower stops working, ensure ALL users exit the inflatable immediately. Make sure the blower tube has not come loose, the deflation zips are still closed and that nothing is obstructing the blower. Failing all this, please contact us for possible further assistance.</li>
                <li>Only use electrical equipment that we have supplied you, as we have ensured that it meets all health and safety guidelines.</li>
                <li>Do not allow any person to interfere, adjust or repair any electrical item, even if qualified to do so. This may result in an additional cost for the replacement or repair of damaged parts.</li>
             </ul>
          </Section>

          <Section title="Delivery, Setup & Collection">
             <ul className="list-disc list-inside space-y-2">
                <li>It is the responsibility of the hirer to ensure there is adequate access in order to deliver, set up and collect the equipment.</li>
                <li>It is the responsibility of the hirer to ensure the area where the equipment is to be set up is clear (eg. no garden furniture), free from dog/other animal mess, there are no over hanging branches and the grass is not too long (if any). This can cause delays to other deliveries and you may be charged extra for this (£40 for up to half an hour, and another £40 for every extra half hour).</li>
                <li>It is the responsibility of the hirer to arrange supervision of the children during setting up and packing away of the equipment. Do not allow the children to touch the equipment during setting up and packing away. Pauls bouncy castles can not be held responsible for children getting hurt on our equipment during setting up and packing away.</li>
             </ul>
          </Section>

          <Section title="Booking & Payment">
            <ul className="list-disc list-inside space-y-2">
                <li>A non-refundable booking fee of 25% of the total amount is payable upon booking. Payment instructions are included in the confirmation email and you will have 24 hours to pay the booking fee. Failing to do so will result in the booking being cancelled. The remaining balance must be transferred the day before the event. Should you wish to move your booking to another date, we can transfer the booking fee across to the new date.</li>
                <li>We reserve the right to refuse hire if the hirer or venue is deemed to be unsuitable by us.</li>
                <li>It is the responsibility of the hirer to check that the equipment will fit inside the venue. Unfortunately we cannot issue a refund if we arrive at the venue to find that the equipment will not fit. All measurements can be found on our website and if you are unsure please check with the venue you have hired.</li>
            </ul>
          </Section>
           <p className="text-center font-semibold pt-4 text-slate-700">Any further questions, please do not hesitate to ask.</p>
        </div>
      </div>
    </div>
  );
};