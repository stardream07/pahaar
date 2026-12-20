// Editorial prompts and time budgets, never visitor hours or access guarantees.
// Place references live in the catalogue. Additional reading in GUIDE.md.
function fieldGuide(){
 const activities={
  'the-ridge':'Frame Christ Church’s clock tower against the rooftops from the open Ridge.',
  'mall-road-shimla':'Trace the Gaiety Theatre façade towards Scandal Point and browse woollens on the Mall.',
  'viceregal-lodge':'Compare the stone arches and timber detailing at the former Viceregal Lodge. Check tour access first.',
  'jakhoo-temple':'Ask about the ropeway or the climb from the Ridge before visiting the Hanuman shrine.',
  'tara-devi-temple':'Pause at the Tara Devi shrine and look back across the Shimla hills from the permitted approach.',
  'summer-hill':'Make a winter colour study of the wooded slopes and old hill houses from public lanes.',
  annandale:'Look across the old Annandale ground and check museum access before travelling down.',
  kufri:'Ask whether Himalayan Nature Park is open. Follow the marked wildlife exhibits, then photograph the cedar canopy from the public approach.',
  'himalayan-nature-park-kufri':'Follow the park’s wildlife interpretation displays and look for Himalayan birds. Confirm visiting hours first.',
  fagu:'Photograph the layers of orchard terraces from the village road, keeping private orchards out of the route.',
  mashobra:'Compare the evergreen canopy and orchard terraces on a public lane around Mashobra.',
  'craignano-nature-park':'Make a field sketch of the conifer canopy from a marked park path if open.',
  naldehra:'Frame the rolling golf meadow through the deodars from a permitted public edge.',
  narkanda:'Look for the pattern of winter orchard terraces around Narkanda. Skip the Hatu ascent.',
  sarahan:'Study the alternating stone and timber at the Bhimakali complex from the public approach.',
  'old-manali':'Trace Old Manali’s timber balconies and sloping roofs from the village lanes.',
  'hidimba-devi-temple':'Look up at the tiered roof and carved timber doorway in the Dhungri cedar grove.',
  'manu-temple':'Visit the Manu shrine in Old Manali and look for the timber detailing above its entrance.',
  'manali-gompa':'Ask about visiting hours and study the colour and symbolism of the monastery paintings.',
  'vashisht-village':'Visit the temple quarter around the hot springs and ask about access before entering.',
  'nehru-kund':'Pause at the spring and listen to the water. Keep the stop short if the approach is icy.',
  'solang-valley':'Photograph the open snow slopes from the valley floor. Ask a local operator about the gondola only if it is running.',
  naggar:'Look for the stone-and-timber walls of Naggar Castle or check the Roerich gallery hours.',
  manikaran:'Follow the public approach to the gurdwara and see the hot springs from permitted areas.',
  'jibhi-waterfall':'Ask your host to confirm the waterfall path. Photograph the falling water from a marked approach.',
  'tirthan-valley':'Arrange a pickup in the valley and listen for river birds from a public path along the Tirthan.',
  ghusaini:'Meet your host in Gushaini and make a photo pair of the village roofs and the Tirthan from the village road.',
  shoja:'Study the changing light over the forest canopy from Shoja village. Leave Jalori Pass off this outing.',
  banjar:'Stop in Banjar town to ask about local wool work and sketch the river valley from a public lane.',
  'sainj-valley':'Listen for valley birds from an open village path. Check park limits with a local guide.',
  'mcleod-ganj':'Browse Tibetan craft in McLeod Ganj and ask about visitor etiquette at the Tsuglagkhang complex.',
  'st-john-in-the-wilderness':'Look for the Gothic stone arches and stained glass among the deodars. Respect service times.',
  'kangra-art-museum':'Compare the fine brushwork and borders of Kangra miniatures at Kotwali Bazaar.',
  'norbulingka-institute':'Visit the Tibetan craft galleries at Sidhpur and ask before entering an active workshop.',
  'gyuto-monastery':'Check prayer times and study the golden roofline from the permitted courtyard.',
  dharamkot:'Listen to the forest around the village lanes. Leave time for the climb back.',
  naddi:'Make a wide photograph of the Dhauladhar skyline from Naddi village if the clouds lift.',
  'bhagsunag-falls':'Ask at Bhagsunag about access before walking towards the falls. Keep the temple as a fallback.',
  'dal-lake-dharamshala':'Look for the reflection of the deodars on Dal Lake from the public shore.',
  'kangra-fort':'Follow the fort gates in sequence and look for the carved stone details.',
  'masroor-rock-cut-temples':'Compare the carved towers and their reflections in the tank from the permitted path.',
  'palampur-tea-gardens':'Follow the curves of the tea rows from a public lane with the Dhauladhar behind them. Ask before entering an estate.',
  andretta:'Ask to see pottery in the village or check the Sobha Singh gallery hours. Leave working studios undisturbed.',
  'saurabh-van-vihar':'Take a short tree-identification walk on an open path in the park.',
  bir:'Look for Tibetan handicrafts around Bir and check visiting hours at a monastery.',
  khajjiar:'Follow the edge of the meadow to frame the pond against the cedar forest. Look for the Khajji Nag temple.',
  'st-johns-church-dalhousie':'Sketch the stone church façade and look at its windows from the permitted entrance.',
  'subhash-baoli':'Pause by the spring and record a minute of forest sound for your travel journal.',
  'bakrota-hills':'Trace a short section of the Bakrota circuit and photograph the changing ridgelines.',
  'panjpula-waterfall':'Check the open approach to the Panchpula cascade and make a slow-shutter study of the water.',
  'bhuri-singh-museum':'Choose a miniature painting and compare it with the coins or musical instruments on display.',
  'chaugan-chamba':'Cross the open Chaugan and sketch the line of roofs along the green.',
  'laxmi-narayan-temple-complex':'Compare the temple towers and their wooden canopies from the permitted approach.',
  barog:'Listen for the narrow-gauge train from the station’s public area. Check access and keep off the tracks.',
  'tarna-devi-hill':'Check the temple approach and look back over the roofs of Mandi.',
  'rewalsar-lake':'Trace the lake edge between the monastery and shrine approaches and watch the reflections.',
  'renuka-lake':'Trace the outline of Renuka Lake from the public shore. Look for water birds.',
  'suketi-fossil-park':'Look at the prehistoric animal models and compare them with the fossil displays.',
  'gobind-sagar-lake':'Frame the folds of the reservoir shore and watch the light move over the water.'
 }
 const afternoons={
  kufri:['The cedars of Kufri','Try a forest photo study from the public park approach. Ask about access before heading beyond the entrance.'],
  'solang-valley':['An afternoon beneath the peaks','Compare the valley light from the meadow edge. Skip the gondola if it would cut into the ride back.'],
  ghusaini:['An hour by the Tirthan','Record the river sounds together from the village lane, then share tea with your host if arranged.'],
  'tirthan-valley':['A riverside sketch','Draw the changing shape of the bank from a public spot your host recommends.'],
  'palampur-tea-gardens':['A tea tasting in town','Ask a tea seller to compare local black and green teas and explain the season’s harvest.'],
  andretta:['An artist’s notebook','Sketch the pottery shapes you noticed. Ask a local studio whether demonstrations are available.'],
  khajjiar:['The Khajji Nag shrine','Check visitor rules and see the carved temple exterior by the meadow.'],
  'mcleod-ganj':['Tibetan craft and tea','Ask a craft seller about the patterns in a woven piece and pause over tea before pickup.'],
  'the-ridge':['A closer look at Christ Church','Trace the Gothic arches in a sketch before following the Ridge towards Scandal Point.'],
  'bhuri-singh-museum':['Colours of Chamba','Make a colour palette from the miniatures you remember. Check photography restrictions first.'],
  'hidimba-devi-temple':['The deodar grove','Compare the cedar trunks and temple rooflines from a permitted spot outside the shrine.'],
  'norbulingka-institute':['The garden paths','Find the water features in the garden and sketch the bright architectural details around them.'],
  barog:['A narrow-gauge afternoon','Listen for the train from the public station entrance and check train timings before you wait.']
 }
 const food={Shimla:'babru, a local bread',Kullu:'steamed siddu with ghee',Kangra:'Kangra tea and a plate of siddu',Chamba:'madra with rice',Mandi:'sepu vadi with rice',Sirmaur:'patande pancakes'}
 const lodging={shimla:'the Ridge or lower Mall Road, near your pickup',manali:'Manali town, near the next pickup',jibhi:'Jibhi village, by an agreed road pickup',dharamshala:'Kotwali Bazaar or lower Dharamshala',dalhousie:'Dalhousie town near Gandhi Chowk',palampur:'Palampur town, close to the market',chamba:'the streets adjoining Chamba Chaugan',kasauli:'Kasauli town near the Mall'}
 const coords={shimla:[31.10333,77.17222],kufri:[31.0979,77.2678],'the-ridge':[31.10479,77.17528],manali:[32.24318,77.18925],'solang-valley':[32.316,77.157],dalhousie:[32.53,75.98],khajjiar:[32.54623,76.05809],jibhi:[31.59228,77.35262],ghusaini:[31.63733,77.42758],palampur:[32.10972,76.53664],andretta:[32.0639,76.563],dharamshala:[32.21528,76.31861],'mcleod-ganj':[32.23861,76.32361],kasauli:[30.9,76.96],barog:[30.89,77.082],mandi:[31.70694,76.93167],'rewalsar-lake':[31.63389,76.83333]}
 const distances={'shimla:kufri':20,'manali:solang-valley':13,'dalhousie:khajjiar':22,'palampur:andretta':13,'dharamshala:norbulingka-institute':7,'manali:naggar':22}
 function describe(p,interests){
   if(p.manualOnly)return 'Unverified stop. Agree on a meeting point, winter access and the return ride before adding activities.'
   if(activities[p.id])return activities[p.id]
   if(p.tags.includes('spiritual'))return 'Ask the caretaker at '+p.name+' about visiting times, then look for the symbols at the shrine entrance.'
   if(p.tags.includes('wildlife'))return 'Keep a bird list at '+p.name+' from a permitted path. Check entry rules first.'
   if(p.tags.includes('art')||p.tags.includes('heritage'))return 'Choose one doorway or façade at '+p.name+' to sketch. Ask locally about its history and before taking photographs.'
   if(p.tags.includes('shopping'))return 'Compare regional woollens at '+p.name+' and ask how the patterns are woven.'
   if(interests.includes('Photography')||p.tags.includes('views'))return 'Make two frames of '+p.name+' from a public path, one wide landscape and one detail of the winter light.'
   return 'Take a short listening walk at '+p.name+'. Note the local trees and birds from a path your host confirms is open.'
 }
 return {activities,afternoons,food,lodging,coords,distances,describe}
}
