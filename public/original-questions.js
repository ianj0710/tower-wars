// Original Tower Wars questions, separate from the imported revision banks.
// topic | prompt | correct | 3 distractors. Business also includes an Edexcel topic code.
const cs=[
['Systems architecture','A CPU repeatedly reads the same small lookup table. Which upgrade is most likely to reduce accesses to RAM?','Larger CPU cache','Larger monitor','Higher-capacity hard disk','Different keyboard'],
['Systems architecture','When will a four-core CPU most likely outperform an equivalent single-core CPU?','When work can be divided into independent tasks','When every operation depends on the previous result','When power is disconnected','When storage is full'],
['Systems architecture','After the control unit decodes an ADD instruction, which component carries out the addition?','ALU','MAR','Program counter','ROM'],
['Systems architecture','A dishwasher uses a dedicated controller to manage its wash cycle. What type of computer is this?','Embedded system','General-purpose server','Network switch','Optical drive'],
['Memory and storage','An unsaved document disappears after a power cut. Where was its unsaved data most likely held?','RAM','ROM','DVD','Printed backup'],
['Memory and storage','An artist must restore every pixel of an archived image exactly. Which compression approach is appropriate?','Lossless','Lossy','Lower colour depth','Lower resolution'],
['Memory and storage','Why can heavy use of virtual memory slow a computer down?','Secondary storage is generally slower than RAM','Virtual memory disables CPU registers','ROM becomes volatile','The monitor uses more pixels'],
['Networks','Two classrooms on separate IP networks must exchange packets. Which device connects those networks?','Router','Keyboard','Switch operating only within one LAN','Monitor'],
['Networks','One computer’s own network cable fails in a star topology. What happens?','Only that computer loses its connection','All computers disconnect','The server deletes its files','The topology becomes mesh'],
['Networks','Why can a full mesh topology be expensive to install?','Many connections between devices are required','It requires no connections','Only one computer can use it','Every connection uses a satellite'],
['Cyber security','A fraudulent message links to a fake school login. Which technique is this?','Phishing','Defragmentation','Compression','Load balancing'],
['Cyber security','What does requiring an additional authentication factor help prevent?','Access using a stolen password alone','All hardware failure','All unwanted email','Every possible data breach'],
['Cyber security','A database uses parameterised queries. Which attack does this help prevent?','SQL injection','Physical theft','Shoulder surfing','Optical disk damage'],
['Systems software','Which operating system task allows several programs to share CPU time?','Scheduling processes','Manufacturing CPU cores','Writing web content','Creating every network packet'],
['Systems software','Which software manages the folders and files on a storage device?','Operating system','Spreadsheet formula','Web page markup','CPU cache'],
['Ethical and legal','A website collects only data needed to deliver its service. Which principle is this?','Data minimisation','Unlimited retention','Copyright assignment','Open-source licensing'],
['Ethical and legal','A school replaces working computers every year. Which environmental concern is especially relevant?','Electronic waste and resource use','Increased colour depth','Faster validation','Packet routing'],
['Ethical and legal','Online source code has a licence requiring attribution. What should a programmer do when reusing it?','Follow the licence and credit the author','Remove the licence','Claim sole authorship','Assume online code has no owner'],
['Algorithms','A sorted list contains 1,024 records. Which search repeatedly halves the remaining search area?','Binary search','Linear search','Bubble sort','Insertion sort'],
['Algorithms','A programmer splits a game into drawing, scoring and movement modules. Which technique is this?','Decomposition','Compression','Encryption','Casting'],
['Algorithms','Which sorting algorithm repeatedly swaps adjacent items that are out of order?','Bubble sort','Binary search','Linear search','Hashing'],
['Programming','A menu must repeat until a user chooses Quit. Which construct is most suitable?','Condition-controlled iteration','Single assignment','One-off output','Constant declaration'],
['Programming','Why pass price and quantity into a function as parameters?','To allow different inputs on each call','To force identical inputs each time','To prevent return values','To store them permanently in ROM'],
['Programming','What is the result of x MOD 2 when x is an even integer?','0','1','2','x'],
['Producing robust programs','A form accepts ages 11 to 18 inclusive. Which is a valid boundary test value?','11','14','25','hello'],
['Producing robust programs','A program refuses an empty name field. What is it checking?','Presence validation','Encryption','CPU performance','Compression'],
['Producing robust programs','A program runs but calculates the wrong total. Which type of error is most likely?','Logic error','Syntax error','Network error','Hardware error'],
['Boolean logic','A door alarm sounds only if the door is open AND the system is armed. When does it sound?','Both conditions are true','Only the door is open','Only the system is armed','Neither condition is true'],
['Boolean logic','An alert is sent when at least one of two sensors reports a fault. Which gate models this?','OR','AND','NOT','NAND'],
['Programming languages and IDEs','Which IDE feature lets a programmer pause execution at a chosen line and inspect variables?','Debugger with breakpoints','File compression tool','Browser cookie','Router'],
['Programming languages and IDEs','Why is a high-level language generally easier to maintain than assembly?','Its syntax is closer to human-readable instructions','It never needs translation','It is identical to machine code','It runs without a processor'],
['Data representation','How many bits per pixel are needed to represent 16 different colours?','4','2','8','16'],
['Data representation','A sound recording uses more bits per sample but the same sample rate. What changes?','Amplitude is represented more precisely','More samples are taken each second','Duration doubles','File size must decrease']
];
const business=[
['Business activity','1.1','A bicycle repair start-up uses the founder’s savings. What is an example of entrepreneurial risk?','Savings may be lost if too few customers book','A wage is guaranteed','The service has no costs','Every customer must buy a repair'],
['Business activity','1.1','A bakery decorates plain cakes with personalised designs and sells them for more. What is it increasing?','Added value','Trade credit','Staff turnover','Fixed costs only'],
['Marketing','1.2','A gym interviews potential members about preferred classes. What kind of data is this?','Primary market research','Secondary market research','Balance sheet data','Production budget data'],
['Marketing','1.2','A café targets parents of young children by offering a play area. Which approach is this?','Market segmentation','Mass production','External recruitment','Overdraft finance'],
['Finance','1.3','A supplier allows a retailer 30 days to pay for stock. What is this?','Trade credit','Share capital','Cash discount','Market share'],
['Finance','1.3','A firm needs short-term funding because a customer is late paying. Which source may be suitable?','Overdraft','A new factory','Retained profit that does not exist','An unmade cash sale'],
['Business activity','1.4','Two friends form a partnership. What is one potential benefit over operating alone?','Shared skills and responsibility','Guaranteed profit','No decisions are required','No disagreements are possible'],
['Business activity','1.4','What potential disadvantage faces a franchisee?','Fees and limits on independent decisions','No franchisor rules','Guaranteed sales','No start-up costs'],
['External influences','1.5','A firm has a variable-rate loan. What is the likely direct effect of rising interest rates?','Higher interest payments','Lower interest payments','Automatically higher share capital','Automatically lower rent'],
['External influences','1.5','A UK importer buys goods in euros. Other things equal, what happens if sterling strengthens against the euro?','Goods cost fewer pounds','Goods cost more pounds','Exchange rates have no effect','UK exports become cheaper for foreign buyers'],
['Business activity','2.1','A coffee chain buys its competitor. Which type of growth is this?','External growth','Internal growth only','Market research','Product differentiation'],
['Business activity','2.1','A manufacturer doubles output and negotiates lower component prices per unit. Which benefit is this?','Purchasing economies of scale','Reduced total output','Diseconomies of scale','Higher average variable cost'],
['Marketing','2.2','A new drinks firm charges a low launch price to attract customers from competitors. Which pricing method is this?','Penetration pricing','Price skimming','Premium pricing','Cost-plus pricing only'],
['Marketing','2.2','A supermarket gives its cereal distinctive packaging. Which marketing-mix element is mainly changing?','Product','Place','Recruitment','Cash flow'],
['Operations','2.3','A furniture maker produces one bespoke desk for each customer. Which production method is used?','Job production','Flow production','Mass production','Continuous production'],
['Operations','2.3','A restaurant prepares groups of identical meals at a time. Which production method is this?','Batch production','Job production only','Flow production only','Market segmentation'],
['Operations','2.3','A retailer relies on deliveries arriving just before stock is needed. What is a risk?','Supply delays may cause stockouts','Storage costs must rise','Quality becomes irrelevant','Suppliers become unnecessary'],
['Finance','2.4','A firm’s revenue rises but its total costs rise by more. What happens to profit?','Profit falls','Profit rises by the revenue increase','Profit stays the same','Revenue becomes a liability'],
['Finance','2.4','A profitable shop cannot pay a supplier on time. Why might this happen?','Cash receipts arrive after payments are due','Profit and cash are identical','Assets are immediately spendable','Credit customers always pay immediately'],
['Human resources','2.5','A shop trains an existing employee for a supervisor role. Which recruitment approach is it using?','Internal recruitment','External recruitment','Outsourcing','Market segmentation'],
['Human resources','2.5','A salesperson earns pay based on sales made. What is this?','Commission','Salary only','Dividends','Overdraft'],
['Human resources','2.5','A new worker learns safety procedures and workplace rules on their first day. What training is this?','Induction','External recruitment','Job rotation only','Appraisal']
];
const as=[
['Markets','A concert venue reduces ticket prices. Ceteris paribus, what occurs on its demand curve?','An extension in quantity demanded','A contraction in quantity demanded','A rightward shift of demand','A leftward shift of supply'],
['Markets','An increase in the price of a substitute increases demand for a firm’s product. What relationship explains this?','Positive cross-price elasticity of demand','Negative cross-price elasticity of demand','Perfectly inelastic supply','Negative income elasticity for all goods'],
['Markets','Consumer incomes rise and demand for a normal good increases. What happens to demand?','It shifts right','It shifts left','Quantity demanded contracts along the curve','Supply shifts left automatically'],
['Markets','A major cost increase affects all suppliers in a competitive market. Other things equal, what is the likely equilibrium change?','Higher price and lower quantity','Lower price and higher quantity','Higher price and higher quantity','Lower price and lower quantity'],
['Markets','When price is below market equilibrium, what is likely to occur?','Excess demand','Excess supply','Zero demand','Zero costs'],
['Markets','When demand is price inelastic, what is the likely effect of a small price increase on total revenue?','Revenue increases','Revenue decreases','Revenue must remain constant','Revenue becomes fixed cost'],
['Business activity','Which stakeholder conflict is most plausible?','Shareholders seek higher dividends while workers seek higher pay','All stakeholders want identical outcomes','Customers want higher prices while suppliers want lower prices','Managers never care about performance'],
['Business activity','Why may a social enterprise reinvest most of its surplus?','To support its social objectives','To remove the need for customers','To guarantee dividends','To avoid accounting for costs'],
['Business activity','Which is an example of opportunity cost?','Buying machinery means forgoing a training programme','Receiving a supply discount','Earning revenue from both projects','Reducing waste without sacrificing anything'],
['Finance','A machine is purchased with retained profit. What is one potential advantage?','Avoids interest payments and dilution of ownership','Retained profit has no opportunity cost','A return is guaranteed','The machine becomes a current asset'],
['Finance','Why may a profitable business become insolvent?','It lacks cash to meet liabilities when due','Profit always equals bank cash','All assets can be sold immediately at book value','Every customer pays before delivery'],
['Finance','Which item is normally a current liability?','Trade payables due shortly','Factory building','Long-term machinery','Share capital'],
['Finance','What is one limitation of break-even analysis?','It relies on assumptions about costs and revenue','It excludes fixed costs','It cannot estimate output','It guarantees actual profit'],
['Marketing','A premium brand segments consumers by income. Why?','To target customers with suitable purchasing power','To eliminate competition','To avoid research','To guarantee low costs'],
['Marketing','A survey samples only loyal customers. What is its likely limitation?','It may not represent the wider market','Its results must be perfectly reliable','It automatically becomes secondary data','It has no opportunity cost'],
['Marketing','Sales growth slows during a product’s maturity stage. Which action could extend its life cycle?','Update the design or target a new segment','Stop all promotion','Remove all features','Increase costs without changing the offer'],
['Operations','Output rises using existing capacity without changing fixed costs. What happens to average fixed cost?','It falls','It rises','It stays equal to total fixed cost','It becomes variable cost'],
['Operations','A firm operates at close to maximum capacity for months. What possible problem arises?','Equipment wear and reduced flexibility','Guaranteed lower defect rates','Unlimited spare capacity','No maintenance needed'],
['Operations','How does quality assurance differ from final-product inspection?','It builds prevention into processes','It checks finished items only','It removes customer requirements','It guarantees no training costs'],
['Human resources','A manager delegates authority but retains accountability. What may be a benefit?','Faster decisions closer to the work','The manager loses all responsibility','Employees cannot learn skills','Objectives become unnecessary'],
['Human resources','Which practice is most likely to satisfy recognition needs in Herzberg’s theory?','Acknowledging an employee’s achievement','Reducing office temperature','Paying only the legal minimum wage','Repairing a broken chair'],
['Human resources','A manager has a wide span of control. What does this mean?','Many direct reports','Many hierarchy layers necessarily','Several direct managers per employee','No supervision'],
['External influences','Consumer confidence falls. Which effect is likely for some discretionary products?','Lower demand','Guaranteed higher demand','All fixed costs fall','Every profit margin increases'],
['External influences','Sterling appreciates. Other things equal, what is a potential effect on a UK exporter?','Products become more expensive in foreign currency','Products become cheaper in foreign currency','UK wage bills become zero','Output automatically doubles']
];
const r13=[
['Digital Citizenship','An unexpected school sign-in link asks for your password. What should you do?','Verify it with school IT or a trusted adult before signing in','Enter the password to test it','Forward it to everyone','Use someone else’s password'],
['Digital Citizenship','Why ask permission before sharing a classmate’s photo online?','They have privacy rights and may not want it shared','Every photo is automatically public','Sharing deletes the original','Permission reduces file size'],
['Computer Hardware','What does the CPU do?','Executes instructions','Prints documents','Displays images directly','Stores paper'],
['Computer Hardware','Why is RAM useful while a program runs?','It holds data and instructions currently in use','It prints the program','It is permanent without power','It connects the display cable'],
['Computational Thinking','A school trip is planned by splitting travel, food and activities into tasks. What technique is this?','Decomposition','Encryption','Compression','Randomisation'],
['Computational Thinking','A journey map shows only roads and relevant landmarks. What technique is this?','Abstraction','File transfer','Binary addition','Printing'],
['Flowcharts','Which flowchart symbol represents a decision?','Diamond','Oval','Rectangle','Arrow'],
['Flowcharts','What do arrows show in a flowchart?','Direction of control flow','Password length','RAM size','File size']
];
function numeric(rows,topic,prompt,answer,wrong,format=String,code=null){
 const correct=format(answer),distinct=[...new Set(wrong.map(format))].filter(v=>v!==correct);
 if(distinct.length<3)throw Error('Invalid numeric options: '+prompt);
 rows.push([topic,...(code?[code]:[]),prompt,correct,...distinct.slice(0,3)]);
}
for(let i=0;i<12;i++){
 const n=37+i*7;numeric(cs,'Data representation','Convert binary '+n.toString(2).padStart(8,'0')+' to denary.',n,[n-1,n+8,n+16]);
 const w=24+i*8,h=15+i*3,d=[2,4,8][i%3],bits=w*h*d;
 numeric(cs,'Data representation','Ignoring metadata, how many bits are needed for a '+w+' × '+h+' image at '+d+' bits per pixel?',bits,[w*h,bits*8,bits+w],x=>x+' bits');
 const start=i+2,step=i%4+2,count=i%5+3,result=start+step*count;
 numeric(cs,'Programming','A variable starts at '+start+'. A loop adds '+step+' to it exactly '+count+' times. What is its final value?',result,[result-step,result+step,result+1,step*count]);
}
const currency=n=>'£'+n.toLocaleString('en-GB');
for(let i=0;i<12;i++){
 const fixed=360+i*90,price=12+i,variable=6+i%3,units=48+i*11,revenue=price*units,total=fixed+variable*units,profit=revenue-total;
 numeric(business,'Finance','A school uniform shop sells '+units+' items at £'+price+' each. What is sales revenue?',revenue,[revenue-price,revenue+price,units+price],currency,'1.3');
 numeric(business,'Finance','A pop-up shop sells '+units+' items at £'+price+' each. Variable cost per item is £'+variable+' and fixed costs are £'+fixed+'. Calculate profit.',profit,[revenue-variable*units,revenue-fixed,total,profit+1],currency,'2.4');
 const contrib=4+i%5,breakeven=90+i*15,cost=contrib*breakeven;
 numeric(business,'Finance','A craft firm has fixed costs of £'+cost+' and contribution of £'+contrib+' per item. Calculate break-even output.',breakeven,[breakeven+contrib,breakeven-10,cost],n=>n+' units','1.3');
 const base=1000+i*200,rate=10+i*2,inc=base*rate/100;
 numeric(as,'Finance','An investment costs £'+base+' and earns an average annual profit of £'+inc+'. Calculate ARR.',rate,[rate+5,rate/2,rate+10],n=>n+'%');
 const pchange=[5,10,20,25][i%4],ratio=[.4,.8,1.2,1.6,2,2.4,3,1,.6,1.4,1.8,2.2][i],change=Number((pchange*ratio).toFixed(2));numeric(as,'Markets','Price increases by '+pchange+'% and quantity demanded falls by '+change+'%. Calculate PED, including its sign.',-ratio,[ratio,Number((-1/ratio).toFixed(2)),-ratio-1,-ratio-2]);
 const capacity=100+i*20,pct=40+i*5,actual=capacity*pct/100;
 numeric(as,'Operations','A factory produces '+actual+' units per day at a maximum capacity of '+capacity+'. Calculate capacity utilisation.',pct,[pct-10,pct+5,100-pct,pct+10],n=>n+'%');
}
export const originalQuestions={cs,business,as,r13};
