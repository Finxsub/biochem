function topic(id,title,section,summary,clinical,table,rows){
  return {id,title,category:'Clinical',source:{title:'Lippincott’s Illustrated Reviews: Biochemistry, 5th ed.', section},summary,clinical,table,
   steps:rows.map(([name,question,answer,hint,detail,note])=>({name,question,answer,hint,detail,clinical:note||clinical}))}
}

export const clinical = [
topic('fructose','Fructose, mannose and sorbitol','Ch. 12, pp. 137–140',
'Follow each sugar to its point of entry into glycolysis. The liver handles fructose through a phosphate intermediate. Mannose enters further upstream. The polyol pathway links glucose to fructose through sorbitol.',
'Why can a child tolerate milk but become ill after weaning? Sucrose introduces fructose. When aldolase B is deficient, fructose 1-phosphate traps phosphate, limiting ATP regeneration and impairing glucose production.',
[['Process','Enzyme','Product'],['Fructose phosphorylation','Fructokinase','Fructose 1-phosphate'],['Cleavage','Aldolase B','DHAP + glyceraldehyde'],['Mannose entry','Phosphomannose isomerase','Fructose 6-phosphate'],['Glucose reduction','Aldose reductase','Sorbitol']],
[
['Hepatic entry','Why is fructose metabolism less constrained by phosphofructokinase-1?','Fructokinase forms fructose 1-phosphate. Aldolase B then produces two three-carbon compounds downstream of the PFK-1 reaction.','Think about where the trioses enter.','DHAP can enter glycolysis. Glyceraldehyde must first be phosphorylated to glyceraldehyde 3-phosphate.'],
['Two enzyme defects','What distinguishes essential fructosuria from hereditary fructose intolerance?','Fructokinase deficiency causes benign urinary fructose loss. Aldolase B deficiency traps the phosphorylated sugar and can produce severe hypoglycemia.','Ask whether fructose has already acquired a phosphate.','Sorbitol can also supply fructose. That connection explains why the trigger list in hereditary intolerance extends beyond fructose and sucrose.'],
['Mannose','How does mannose enter glucose metabolism?','After phosphorylation, mannose 6-phosphate is rearranged to fructose 6-phosphate.','Which glycolytic intermediate has six carbons and a ketone?','Phosphomannose isomerase catalyzes the reversible rearrangement. Mannose is the C-2 epimer of glucose.'],
['Polyol pathway','Why does sorbitol accumulate in some tissues during hyperglycemia?','Aldose reductase uses NADPH to reduce glucose to sorbitol. Where sorbitol dehydrogenase activity is low, conversion to fructose cannot keep pace.','Compare production with disposal.','Sorbitol crosses membranes poorly. Retention draws water into the cell.','How can excess glucose affect the lens? Sorbitol accumulation increases osmotic stress in the lens, contributing to cataracts.']
]),
topic('galactose','Galactose metabolism','Ch. 12, pp. 140–144 · Fig. 12.5',
'Galactose released from lactose joins the glucose pathway through a UDP-linked exchange. Compare the accumulating products when either of the first two reactions is blocked.',
'What distinguishes classic galactosemia from an isolated galactokinase defect? Both can produce cataracts through galactitol. Accumulation of galactose 1-phosphate with serious hepatic involvement points to the transferase defect.',
[['Step','Enzyme','Main product'],['1','Galactokinase','Galactose 1-phosphate'],['2','GALT','UDP-galactose and glucose 1-phosphate'],['3','Epimerase','UDP-glucose']],
[
['Phosphorylation','Which enzyme uses ATP to trap galactose in the cell?','Galactokinase produces galactose 1-phosphate.','Its name follows the substrate.','Galactose comes principally from lactose, which intestinal lactase splits into glucose and galactose.'],
['Uridyl transfer','What does GALT exchange?','Galactose 1-phosphate reacts with UDP-glucose to form UDP-galactose and glucose 1-phosphate.','Follow the UDP group.','UDP-galactose can supply glycosylation reactions or be converted to UDP-glucose by epimerization.'],
['Lens injury','What makes the lens vulnerable when galactose builds up?','Aldose reductase converts excess galactose into galactitol. Its accumulation produces osmotic injury.','Recall what happens to glucose in the polyol pathway.','A galactokinase block leaves free galactose available for that side reaction. A GALT block also causes accumulation of galactose 1-phosphate.']
]),
topic('amino-disorders','Inborn errors of amino acid metabolism','Ch. 20, pp. 268–276 · Figs. 20.14–20.22',
'Start with the accumulated metabolite. Identify its normal enzyme and the missing product, then use the clinical findings to distinguish neighboring blocks.',
'Why can two children with high phenylalanine have different biochemical problems? A block in tetrahydrobiopterin metabolism affects additional hydroxylases needed to make catecholamines and serotonin. A defect limited to phenylalanine hydroxylase has a narrower effect.',
[['Disorder','Deficient activity','Key clue'],['Classic PKU','Phenylalanine hydroxylase','High phenylalanine'],['MSUD','Branched-chain α-keto acid dehydrogenase','Branched-chain keto acids'],['Classic homocystinuria','Cystathionine β-synthase','Lens displacement'],['Alkaptonuria','Homogentisic acid oxidase','Dark urine on standing']],
[
['Phenylketonuria','Which reaction is impaired in classic PKU?','Phenylalanine hydroxylase normally produces tyrosine from phenylalanine. Its deficiency raises phenylalanine and limits tyrosine formation.','The normal product is another aromatic amino acid.','The reaction requires tetrahydrobiopterin. In the blocked pathway more phenylalanine enters alternate routes producing phenylketones.'],
['Maple syrup urine disease','Which common step fails in MSUD?','Oxidative decarboxylation of branched-chain α-keto acids is impaired.','Look just after the transamination of three related amino acids.','Leucine, isoleucine and valine share this dehydrogenase complex. Their amino acids and corresponding keto acids accumulate.','Why does a single enzyme defect affect three amino acids? Their pathways converge on one dehydrogenase complex. Accumulation is associated with neurologic injury and a characteristic sweet odor.'],
['Homocystinuria','Which reaction is impaired in the classic form of homocystinuria?','Cystathionine β-synthase normally channels homocysteine into cystathionine.','Think of the transsulfuration route.','The enzyme requires a vitamin B₆ cofactor. Some affected individuals retain activity that responds to pyridoxine.','Which features accompany excess homocysteine? Displaced lenses, skeletal abnormalities and a tendency to thrombosis can occur together.'],
['Alkaptonuria','Which metabolite explains the color of urine in alkaptonuria?','Homogentisic acid accumulates and oxidizes to a dark pigment on standing.','Follow tyrosine breakdown.','Loss of homogentisic acid oxidase interrupts degradation of tyrosine.','How are dark urine and joint disease related? Homogentisic acid oxidation produces pigment that can accumulate in connective tissue. Large joints can develop arthritis.']
]),
topic('transport','Transport defects','Ch. 8, pp. 96–97 · Ch. 19, pp. 249–250',
'A transport defect changes which compounds cross a membrane. Shared carriers explain why a group of otherwise different compounds can appear together in urine.',
'Why is cystine the stone-forming compound in cystinuria? It shares a defective carrier with three dibasic amino acids but is especially poorly soluble. Urinary cystine can precipitate.',
[['Transport system','Substrate or tissue','Distinguishing property'],['GLUT4','Muscle and adipose tissue','Insulin responsive'],['SGLT','Glucose and sodium','Coupled uptake'],['Cystinuria carrier','Cystine, ornithine, arginine, lysine','Renal stone risk'],['Hartnup carrier','Neutral amino acids','Pellagra-like findings']],
[
['Glucose carriers','How does a GLUT transporter differ from SGLT?','GLUT proteins facilitate movement down a glucose gradient. SGLT couples glucose uptake to sodium entry and can move glucose against its gradient.','Which carrier uses the gradient of a second solute?','GLUT4 is insulin responsive. GLUT2 in liver can mediate either uptake or release according to the prevailing gradient.'],
['Cystinuria','Which four compounds share the affected transport system?','Cystine, ornithine, arginine and lysine.','The initials spell COAL.','A defect in their shared transport system increases urinary loss of all four compounds.'],
['Hartnup disorder','Which substrate group distinguishes Hartnup disorder from cystinuria?','The defect affects transport of neutral amino acids.','Think of tryptophan.','Loss of neutral amino acids, including tryptophan, can produce pellagra-like findings.','How can a transport problem resemble a vitamin deficiency? Reduced availability of tryptophan limits a precursor for niacin synthesis.']
]),
topic('calcium','Calcium and phosphate regulation','Ch. 28, pp. 386–389 · Figs. 28.23–28.25',
'Trace vitamin D activation through the liver and kidney. Then connect the active hormone to intestinal uptake, renal conservation and exchange with bone.',
'Why can chronic renal failure disturb bone mineralization? The kidney has reduced capacity to produce active vitamin D. Phosphate retention further complicates calcium and phosphate balance.',
[['Signal','Immediate response'],['Low plasma calcium','More parathyroid hormone'],['Low plasma phosphate','Increased renal 1-hydroxylase activity'],['Calcitriol','Greater intestinal calcium and phosphate uptake'],['Calcitonin','Less calcium mobilization from bone']],
[
['Vitamin D activation','Where do the two activation steps occur?','Liver hydroxylation at carbon 25 precedes kidney hydroxylation at carbon 1, producing calcitriol.','Follow the circulating 25-hydroxy intermediate.','Calcitriol is 1,25-dihydroxycholecalciferol. A defect in the second reaction limits formation of the active hormone.'],
['Hormonal control','How does low calcium promote calcitriol formation?','Low plasma calcium stimulates parathyroid hormone release. PTH increases renal 1-hydroxylase activity.','Connect the parathyroids to the kidney.','Low phosphate also stimulates the renal enzyme directly. The active product feeds back to restrain its formation.','What pattern accompanies insufficient PTH? Calcium falls while phosphate rises.'],
['Intestinal uptake','What changes in intestinal cells after calcitriol binds its receptor?','The hormone–receptor complex changes gene expression, increasing calcium uptake. Phosphate absorption also increases.','Think about regulation at DNA.','Calcitriol also helps conserve renal calcium and can mobilize calcium and phosphate from bone when required.'],
['Mineralization','How does vitamin D deficiency affect the skeleton at different ages?','Poor mineralization of growing bone causes rickets. Demineralization of existing adult bone causes osteomalacia.','Consider whether bone is still growing.','In rickets, collagen matrix formation continues while mineral deposition is inadequate.','Why can bones bend in rickets? Matrix continues to form without enough mineral to give it normal rigidity.']
]),
topic('neurotransmitters','Neurotransmitters','Ch. 5, p. 62 · Ch. 17, p. 204 · Ch. 21, pp. 285–288',
'Compare the amino acid precursors and the order of hydroxylation, decarboxylation and methylation. Separate the reactions that make a signal from the enzymes that terminate it.',
'Why does a tetrahydrobiopterin defect affect several transmitters? The early hydroxylations in both catecholamine and serotonin synthesis require BH₄.',
[['Starting point','Key transformation','Product'],['Tyrosine','Hydroxylation','DOPA'],['DOPA','Decarboxylation','Dopamine'],['Dopamine','β-Hydroxylation','Norepinephrine'],['Norepinephrine','Methylation','Epinephrine'],['Histidine','Decarboxylation','Histamine']],
[
['Catecholamines','Which step limits catecholamine synthesis?','Tyrosine hydroxylase forms DOPA, using tetrahydrobiopterin.','Start before the decarboxylation.','DOPA decarboxylase uses pyridoxal phosphate to produce dopamine. Dopamine β-hydroxylase then makes norepinephrine.','What links DOPA to Parkinson disease? Loss of dopamine-producing cells reduces dopamine availability. DOPA is the immediate biosynthetic precursor.'],
['Methyl donation','Which donor converts norepinephrine into epinephrine?','S-adenosylmethionine supplies the methyl group.','Recall the activated form of methionine.','Catecholamine breakdown also uses methylation through COMT, together with oxidative deamination by MAO.','Why might urinary vanillylmandelic acid rise in pheochromocytoma? The tumor can overproduce catecholamines, increasing their breakdown products.'],
['Serotonin and histamine','Which amine requires hydroxylation before decarboxylation?','Serotonin synthesis starts with hydroxylation of tryptophan. Histamine is made by direct decarboxylation of histidine.','Compare the numbers of reactions.','Tryptophan hydroxylase uses BH₄ to form 5-hydroxytryptophan. Decarboxylation then produces serotonin.'],
['Acetylcholine','Which enzyme cleaves acetylcholine?','Acetylcholinesterase hydrolyzes the transmitter.','Its name identifies an ester bond.','Choline is a precursor for both acetylcholine and phosphatidylcholine.','What is the effect of blocking acetylcholinesterase? The ability to cleave acetylcholine falls. This illustrates how inhibition changes substrate disposal.']
]),
topic('nitrogen','Nitrogen transport and the brain','Ch. 19, pp. 250–258',
'Amino groups from different tissues converge on glutamate. Follow the transfer of nitrogen into alanine or glutamine, then trace how it reaches disposal pathways.',
'Why can a liver disorder cause neurologic symptoms? Declining hepatic capacity to remove ammonia can raise its blood level. The central nervous system is particularly sensitive to ammonia.',
[['Enzyme','Nitrogen transfer'],['ALT','Alanine to α-ketoglutarate'],['AST','Glutamate to oxaloacetate'],['Glutamine synthetase','Free ammonia into glutamine'],['Glutaminase','Release of amide nitrogen']],
[
['Transamination','Where does the amino group of alanine go in the ALT reaction?','α-Ketoglutarate accepts it, yielding glutamate and pyruvate.','Identify the keto acid that accepts nitrogen.','The reaction is reversible. AST can move nitrogen from glutamate to oxaloacetate and provide aspartate for urea formation.'],
['Glutamine synthesis','How can the brain incorporate free ammonia into a transportable molecule?','Glutamine synthetase uses ATP to combine ammonia with glutamate, forming glutamine.','Look for an amide rather than a free ion.','Glutamine carries nitrogen without exposing the circulation to the same load of free ammonia.'],
['Ammonia disposal','How is amide nitrogen released from glutamine?','Glutaminase produces glutamate and ammonia.','Reverse the amide-forming change using hydrolysis.','In the liver the ammonia can enter urea synthesis. In the kidney it contributes to acid excretion.']
]),
topic('muscle-clinical','Muscle enzymes and fuel defects','Ch. 5, pp. 65–66 · Ch. 16, pp. 191–193',
'Use the subunit composition of creatine kinase to compare tissues. Then contrast defects in the delivery of long-chain fatty acids to mitochondria.',
'Which defect can cause exercise-associated muscle weakness and myoglobinemia? CPT-II deficiency particularly affects skeletal and cardiac muscle. Prolonged activity increases reliance on fatty acid oxidation.',
[['Finding','Association'],['CK-BB','Brain'],['CK-MM','Predominant skeletal muscle isoenzyme'],['CK-MB','Enriched in cardiac muscle'],['CPT-I deficiency','Hepatic fasting intolerance'],['CPT-II deficiency','Muscle symptoms']],
[
['Isoenzymes','Why does creatine kinase occur in three major isoenzyme forms?','B and M subunits can form the dimers BB, MB and MM.','Combine two subunit types in pairs.','Isoenzymes catalyze the same reaction but differ in structure and tissue distribution. This gives the pattern more information than total activity alone.'],
['Cardiac proteins','Which cardiac marker is a regulatory protein rather than a CK isoenzyme?','Cardiac troponin I participates in contractile regulation. It can enter plasma after cardiac injury.','Distinguish a protein in contractile regulation from an enzyme.','Cardiac troponin persists in plasma longer than CK-MB. The fifth edition illustrates the difference by plotting their time courses.'],
['Carnitine shuttle','How do the prominent manifestations of CPT-I and CPT-II deficiency differ?','CPT-I deficiency chiefly impairs hepatic fuel use during fasting. CPT-II deficiency can present with muscle weakness after prolonged exercise.','Compare the liver with working muscle.','Long-chain acyl groups depend on the carnitine shuttle. Medium-chain fatty acids can cross the inner mitochondrial membrane independently of that system.']
]),
topic('sphingolipids','Sphingolipid storage diseases','Ch. 17, pp. 208–212 · Fig. 17.20',
'When a lysosomal hydrolase fails, its lipid substrate accumulates. Work backward from the stored material to identify the missing reaction.',
'Why can storage disorders cause progressive neurologic decline? Sphingolipids are abundant in nervous tissue. Failure of their stepwise lysosomal breakdown can damage that tissue even when synthesis is normal.',
[['Disorder','Enzyme defect','Stored material'],['Tay–Sachs','β-Hexosaminidase A','GM2 ganglioside'],['Gaucher','Glucocerebrosidase','Glucocerebroside'],['Niemann–Pick A/B','Sphingomyelinase','Sphingomyelin']],
[
['Tay–Sachs','Which substrate builds up in β-hexosaminidase A deficiency?','GM2 ganglioside accumulates.','Think of a ganglioside in nervous tissue.','A specific failure of lysosomal breakdown accounts for the storage of a particular substrate.'],
['Gaucher','What fills the macrophages in Gaucher disease?','Glucocerebroside accumulates because of deficient glucocerebrosidase activity.','The stored lipid and its enzyme have related names.','The characteristic wrinkled appearance of the cytoplasm reflects lipid-filled lysosomes.'],
['Niemann–Pick','Which lipid is stored when sphingomyelinase is deficient?','Sphingomyelin builds up in Niemann–Pick disease types A and B.','Start with the enzyme name.','Compare this with the different stored lipids in Gaucher and Tay–Sachs disease. The substrate identifies the failed hydrolysis.']
])
]
