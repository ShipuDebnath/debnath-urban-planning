/* Debnath Studio: the few things you may want to change by hand. Save the file and reload the page. */
window.AL_SITE={
  name:'Debnath Studio',
  field:'U',                                  /* which of the four sites this is */
  email:'',                                   /* write your address here, for example 'studio@example.com'; while it is empty the link below is shown */
  link:'https://github.com/ShipuDebnath',
  founder:{name:'Shipu Debnath',role:'Founder',focus:'Leads the design of every project in the studio.',bio:'Shipu Debnath runs Debnath Studio. Every project on this site is a study project: designed, drawn and modelled by the studio to show how it thinks.'},

  /* The four sites. url: '' keeps the place with "Coming soon". When a site is online, write its address
     (for example 'https://shipudebnath.github.io/debnath-interior/') and the place becomes a link. Do the same in all four sites. */
  fields:{
    A:{name:'Architecture',short:'Architecture',id:'architecture',col:'#6FC8FF',url:'https://shipudebnath.github.io/debnath-architecture/',
       blurb:'Buildings from the first sketch to a model you can walk through: housing, schools, theatres, stations and hotels.',
       home:{h:['Buildings you','can walk','<em>into.</em>'],p:'Debnath Studio designs buildings and builds each one as a complete model: rooms, stairs, light and people. Pick one and walk in.',mq:['Architecture','Housing','Theatres','Stations','Schools','Hotels','Reuse']},
       services:[['New buildings','From first sketch to a full model, inside and out.',null],['Reuse and retrofit','Start by asking what can stay, then build around it.',/reuse|retrofit|convert|conversion|historic|heritage|mill|factory|warehouse|kept|former|restor|disused|derelict|abandoned/i],['Interiors and detail','Rooms, furniture, stairs and light, drawn with the building.',/house|chapel|library|hotel|school|clinic|studios|baths|lab|restaurant/i]]},
    I:{name:'Interior design',short:'Interior',id:'interior',col:'#E9B872',url:'https://shipudebnath.github.io/debnath-interior/',
       blurb:'Rooms at full size: light, materials and furniture for homes, workplaces and hotels.',
       home:{h:['Rooms, drawn','at full','<em>size.</em>'],p:'Interior projects by Debnath Studio are on their way.',mq:['Interior design']},services:[]},
    U:{name:'Urban planning',short:'Urban',id:'urban-planning',col:'#FF6A3D',url:'https://shipudebnath.github.io/debnath-urban-planning/',
       blurb:'Districts, streets and waterfronts, planned block by block and built as models you can fly over.',
       home:{h:['Districts,','drawn street','by <em>street.</em>'],p:'Debnath Studio plans districts, corridors and waterfronts. Every plan here is a model you can fly over and walk through.',mq:['Urban planning','Masterplans','Streets','Waterfronts','New quarters','Housing']},
       services:[['Masterplans','Blocks, streets and squares for new and old quarters.',null],['Streets and corridors','Lines through a city: trams, canals, quays and main streets.',/street|corridor|transit|canal|public realm|loop|line/i],['Housing quarters','Places to live, with daily needs a short walk away.',/hous|homes|neighbourhood|living|village/i]]},
    L:{name:'Landscape planning',short:'Landscape',id:'landscape-planning',col:'#6FD0A0',url:'https://shipudebnath.github.io/debnath-landscape/',
       blurb:'Parks, coasts and gardens designed with water, soil and climate first.',
       home:{h:['Land that','holds water','and <em>shade.</em>'],p:'Debnath Studio designs parks, coasts and gardens. Every landscape here is a model you can walk through, from the first path to the last tree.',mq:['Landscape planning','Parks','Coasts','Gardens','Wetlands','Campuses']},
       services:[['Parks and gardens','Places to sit, play and grow things.',null],['Water and coast','Rivers, wetlands, lakes and the edge of the sea.',/coast|wetland|river|lake|salt|promenade|canal|flood|storm/i],['Campus and courtyard','Green rooms between buildings and on top of them.',/campus|court|roof|school|cemetery|cloister|terrace/i]]}
  }
};
